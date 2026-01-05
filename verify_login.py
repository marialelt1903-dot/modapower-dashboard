
import requests

try:
    response = requests.post('http://127.0.0.1:8000/api/token/', json={
        "username": "admin",
        "password": "admin123"
    })
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        print("Success! Token received.")
        print(response.json().keys())
    else:
        print(f"Failed: {response.text}")
except Exception as e:
    print(f"Error: {e}")
