
import urllib.request
import json

url = 'http://127.0.0.1:8000/api/token/'
data = json.dumps({"username": "admin", "password": "admin123"}).encode('utf-8')
headers = {'Content-Type': 'application/json'}

req = urllib.request.Request(url, data=data, headers=headers)

try:
    with urllib.request.urlopen(req) as response:
        print(f"Status: {response.status}")
        body = response.read().decode('utf-8')
        print("Response received.")
        if "access" in body:
            print("SUCCESS: Token found in response.")
        else:
            print("FAILURE: No token found.")
except Exception as e:
    print(f"Error: {e}")
