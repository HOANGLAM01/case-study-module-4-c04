import jwt
import time

SECRET_KEY = "my_super_secret!"

def encrypt_data(data):
    payload = {
        "data": data,
        "iat": int(time.time())
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    return token

def decrypt_data(token):
    try:
        decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return decoded.get("data")
    except jwt.InvalidTokenError as e:
        print("Invalid token:", e)
        return None