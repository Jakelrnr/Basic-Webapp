
import requests
from html import unescape

BASE_URL = "http://127.0.0.1:8001"

# Change this to your actual registration endpoint.
REGISTER_ENDPOINT = f"{BASE_URL}/api/register"

payloads = [
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "<svg onload=alert(1)>",
    "\"><script>alert(1)</script>",
    "'><script>alert(1)</script>",
]

print("Username XSS security test")
print("-" * 40)

for index, payload in enumerate(payloads):
    print(f"\nTesting: {payload}")

    try:
        response = requests.post(
            REGISTER_ENDPOINT,
            json={
                "username": payload,
                "email": f"xss-{index}@example.com",
                "password": "TestPassword123!"
            },
            timeout=5
        )
        print("Status:", response.status_code)
        print("Response:", response.text)

        # Check whether the response reflects the payload.
        body = unescape(response.text)

        if payload in body:
            print("[WARNING] Payload reflected unescaped!")
        elif response.status_code in (200, 201):
            print("[INFO] Accepted. Check how the username is displayed.")
        else:
            print(f"[INFO] HTTP {response.status_code}")

    except requests.RequestException as error:
        print(f"[ERROR] {error}")

print("\nTesting complete.")
