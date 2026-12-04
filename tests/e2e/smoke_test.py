"""
NetWatch E2E smoke test (Playwright, sync).

Prerequisites:
- Frontend running at http://localhost:5173
- Backend + DB running (Docker compose)

Run:
  python tests/e2e/smoke_test.py
"""

from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173"
ADMIN_EMAIL = "admin@netwatch.local"
ADMIN_PASSWORD = "Admin123!"


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1400, "height": 900})
        page = context.new_page()

        # Login page
        page.goto(BASE_URL + "/login")
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Sign in").wait_for()
        page.get_by_label("Email").fill(ADMIN_EMAIL)
        page.get_by_label("Password").fill(ADMIN_PASSWORD)
        page.get_by_role("button", name="Sign in").click()
        page.get_by_text("Signed in as").wait_for()
        print("OK  - login")

        # Dashboard
        page.goto(BASE_URL + "/")
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Dashboard", exact=True).wait_for()
        page.get_by_text("Devices up").first.wait_for()
        print("OK  - dashboard")

        # Devices
        page.get_by_role("link", name="Devices").click()
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Devices", exact=True).wait_for()
        page.get_by_role("button", name="Add device").wait_for()
        print("OK  - devices")

        # Incidents
        page.get_by_role("link", name="Incidents").click()
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Incidents", exact=True).wait_for()
        page.get_by_role("button", name="Create incident").wait_for()
        print("OK  - incidents")

        # Maintenance
        page.get_by_role("link", name="Maintenance").click()
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Maintenance", exact=True).wait_for()
        page.get_by_role("button", name="Save record").wait_for()
        print("OK  - maintenance")

        # Alerts
        page.get_by_role("link", name="Alerts").click()
        page.wait_for_load_state("networkidle")
        page.get_by_role("heading", name="Alerts", exact=True).wait_for()
        print("OK  - alerts")

        context.close()
        browser.close()
        print("\nSmoke E2E passed.")


if __name__ == "__main__":
    main()
