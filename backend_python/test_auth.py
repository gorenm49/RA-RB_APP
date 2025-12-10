import requests
import json

base_url = 'http://localhost:5000/api/user'

def test_auth():
    # 1. Signup
    signup_data = {
        'username': 'testuser',
        'email': 'test@example.com',
        'password': 'password123'
    }
    
    print("Testing Signup...")
    try:
        response = requests.post(f"{base_url}/signup", json=signup_data)
        print(f"Signup Status: {response.status_code}")
        print(f"Signup Response: {response.text}")
        
        # If 400 (already exists), try login
        if response.status_code == 400 and 'already exists' in response.text:
            print("User already exists, proceeding to login.")
    except Exception as e:
        print(f"Signup failed: {e}")

    # 2. Signin
    signin_data = {
        'email': 'test@example.com',
        'password': 'password123'
    }
    
    print("\nTesting Signin...")
    try:
        response = requests.post(f"{base_url}/signin", json=signin_data)
        print(f"Signin Status: {response.status_code}")
        print(f"Signin Response: {response.text}")
        
        if response.status_code == 200:
            token = response.json().get('token')
            print("\nLogin successful. Token received.")
            return token
        else:
            print("\nLogin failed.")
            return None
    except Exception as e:
        print(f"Signin failed: {e}")
        return None

if __name__ == "__main__":
    test_auth()
