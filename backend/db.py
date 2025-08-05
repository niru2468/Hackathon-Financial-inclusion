import mysql.connector

def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="admin",
        password="Niraj123@",
        database="finance_bot"
    )
