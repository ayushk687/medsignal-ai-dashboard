from __future__ import annotations

import json
import mimetypes
import os
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from backend.app import MedSignalApp
from backend.scheduler import SchedulerService

BASE_DIR = Path(__file__).resolve().parent
APP = MedSignalApp(BASE_DIR / "data" / "medsignal.db")
SCHEDULER = SchedulerService(APP)


class MedSignalHandler(BaseHTTPRequestHandler):
    server_version = "MedSignalHTTP/2.0"

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api_get(parsed)
            return
        self.serve_static(parsed.path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Unknown endpoint")
            return
        self.handle_api_post(parsed)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Unknown endpoint")
            return
        self.handle_api_delete(parsed)

    def handle_api_get(self, parsed) -> None:
        if parsed.path == "/api/health":
            self.send_json(APP.health())
            return

        if parsed.path == "/api/session":
            session = self.get_authenticated_session()
            if session is None:
                self.send_json({"authenticated": False, "demo_users": self.demo_user_hint()})
                return
            self.send_json({"authenticated": True, "session": session, "demo_users": self.demo_user_hint()})
            return

        session = self.require_session()
        if session is None:
            return

        if parsed.path == "/api/projects":
            self.send_json({"projects": APP.list_projects()})
            return

        if parsed.path == "/api/dashboard":
            query = parse_qs(parsed.query)
            project_id = query.get("projectId", [None])[0]
            self.send_json(APP.get_dashboard(project_id))
            return

        if parsed.path == "/api/cases":
            query = parse_qs(parsed.query)
            project_id = query.get("projectId", [None])[0]
            self.send_json({"cases": APP.list_cases(project_id)})
            return

        if parsed.path == "/api/scheduler/status":
            self.send_json({"scheduler": {**SCHEDULER.status(), **APP.scheduler_status()}})
            return

        if parsed.path.startswith("/api/reports/projects/"):
            project_id = parsed.path.split("/")[-1]
            report = APP.export_project_report(project_id)
            if report is None:
                self.send_json({"error": "Project not found"}, status=HTTPStatus.NOT_FOUND)
                return
            self.send_json(report)
            return

        if parsed.path.startswith("/api/projects/"):
            project_id = parsed.path.split("/")[-1]
            project = APP.get_project(project_id)
            if project is None:
                self.send_json({"error": "Project not found"}, status=HTTPStatus.NOT_FOUND)
                return
            self.send_json(project)
            return

        self.send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def handle_api_post(self, parsed) -> None:
        payload = self.read_json_body()

        if parsed.path == "/api/login":
            email = payload.get("email", "")
            password = payload.get("password", "")
            auth = APP.login(email, password)
            if auth is None:
                self.send_json({"error": "Invalid email or password."}, status=HTTPStatus.UNAUTHORIZED)
                return
            self.send_json(
                {"authenticated": True, "session": auth["session"], "user": auth["user"]},
                cookies={"medsignal_session": auth["session"]["id"]},
            )
            return

        if parsed.path == "/api/register":
            auth, error = APP.register_user(payload)
            if error:
                self.send_json({"error": error}, status=HTTPStatus.BAD_REQUEST)
                return
            self.send_json(
                {"authenticated": True, "session": auth["session"], "user": auth["user"]},
                status=HTTPStatus.CREATED,
                cookies={"medsignal_session": auth["session"]["id"]},
            )
            return

        if parsed.path == "/api/logout":
            session_id = self.get_session_id_from_cookie()
            APP.logout(session_id)
            self.send_json({"authenticated": False}, cookies={"medsignal_session": ""}, clear_cookie=True)
            return

        session = self.require_session()
        if session is None:
            return

        actor_user_id = session["user"]["id"]

        if parsed.path == "/api/projects":
            error = validate_project_payload(payload)
            if error:
                self.send_json({"error": error}, status=HTTPStatus.BAD_REQUEST)
                return
            self.send_json(APP.create_project(payload, actor_user_id), status=HTTPStatus.CREATED)
            return

        if parsed.path == "/api/projects/seed":
            self.send_json({"projects": APP.seed_demo_projects(actor_user_id)})
            return

        if parsed.path == "/api/scans/global":
            self.send_json(APP.run_global_scan(actor_user_id))
            return

        if parsed.path == "/api/cases":
            self.send_json(APP.create_case(payload, actor_user_id), status=HTTPStatus.CREATED)
            return

        if parsed.path == "/api/scheduler/tick":
            self.send_json({"result": SCHEDULER.tick_once(), "scheduler": SCHEDULER.status()})
            return

        if parsed.path.startswith("/api/projects/") and parsed.path.endswith("/scan"):
            project_id = parsed.path.split("/")[-2]
            project = APP.run_scan(project_id, actor_user_id, trigger="manual")
            if project is None:
                self.send_json({"error": "Project not found"}, status=HTTPStatus.NOT_FOUND)
                return
            self.send_json(project)
            return

        self.send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def handle_api_delete(self, parsed) -> None:
        session = self.require_session()
        if session is None:
            return
        actor_user_id = session["user"]["id"]

        if parsed.path.startswith("/api/projects/"):
            project_id = parsed.path.split("/")[-1]
            deleted = APP.delete_project(project_id, actor_user_id)
            if not deleted:
                self.send_json({"error": "Project not found"}, status=HTTPStatus.NOT_FOUND)
                return
            self.send_json({"deleted": True, "project_id": project_id})
            return

        self.send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def serve_static(self, request_path: str) -> None:
        relative_path = "index.html" if request_path in {"/", ""} else request_path.lstrip("/")
        file_path = (BASE_DIR / relative_path).resolve()
        if BASE_DIR not in file_path.parents and file_path != BASE_DIR:
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return
        if not file_path.exists() or not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        content_type, _ = mimetypes.guess_type(file_path.name)
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type or "application/octet-stream")
        self.end_headers()
        self.wfile.write(file_path.read_bytes())

    def require_session(self) -> dict | None:
        session = self.get_authenticated_session()
        if session is None:
            self.send_json({"error": "Authentication required."}, status=HTTPStatus.UNAUTHORIZED)
            return None
        return session

    def get_authenticated_session(self) -> dict | None:
        session_id = self.get_session_id_from_cookie()
        return APP.get_session(session_id)

    def get_session_id_from_cookie(self) -> str | None:
        header = self.headers.get("Cookie")
        if not header:
            return None
        cookie = SimpleCookie()
        cookie.load(header)
        morsel = cookie.get("medsignal_session")
        return morsel.value if morsel else None

    def demo_user_hint(self) -> list[dict]:
        return [
            {"email": "safety.lead@medsignal.ai", "password": "demo123", "role": "Safety Lead"},
            {"email": "analyst@medsignal.ai", "password": "demo123", "role": "Analyst"},
            {"email": "reviewer@medsignal.ai", "password": "demo123", "role": "Clinical Reviewer"},
        ]

    def read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length == 0:
            return {}
        raw_body = self.rfile.read(length)
        if not raw_body:
            return {}
        return json.loads(raw_body.decode("utf-8"))

    def send_json(
        self,
        payload: dict,
        status: HTTPStatus = HTTPStatus.OK,
        cookies: dict[str, str] | None = None,
        clear_cookie: bool = False,
    ) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if cookies:
            for name, value in cookies.items():
                if clear_cookie:
                    self.send_header("Set-Cookie", f"{name}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax")
                else:
                    self.send_header("Set-Cookie", f"{name}={value}; Path=/; HttpOnly; SameSite=Lax")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args) -> None:
        return


def validate_project_payload(payload: dict) -> str | None:
    if not payload.get("name"):
        return "Project name is required."
    if not payload.get("description"):
        return "Project description is required."
    if not isinstance(payload.get("keywords"), list) or not payload["keywords"]:
        return "At least one keyword is required."
    if not isinstance(payload.get("sources"), list) or not payload["sources"]:
        return "At least one source is required."
    if payload.get("frequency") not in {"Real-time", "Daily", "Weekly"}:
        return "Frequency must be Real-time, Daily, or Weekly."
    return None


def main() -> None:
    host = os.environ.get("MEDSIGNAL_HOST", "127.0.0.1")
    port = int(os.environ.get("MEDSIGNAL_PORT", "8000"))
    server = ThreadingHTTPServer((host, port), MedSignalHandler)
    SCHEDULER.start()
    print(f"MedSignal AI running at http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
