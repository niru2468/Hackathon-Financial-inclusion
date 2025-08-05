from flask import Flask, request, jsonify, render_template, redirect
from flask_cors import CORS
# import mysql.connector
from openai import AzureOpenAI
import os
import base64
app = Flask(__name__)
CORS(app)
#UNCOMMENT BELOW KEYS
# client = AzureOpenAI(
#     api_version="2025-01-01-preview",
#     azure_endpoint="https://niraj-mdhfkt22-swedencentral.cognitiveservices.azure.com/openai/deployments/gpt-4o-mini-deploy-2025/chat/completions?api-version=2025-01-01-preview",
#     api_key="Ef005dFEiUPqj6okBNsErej39HhEug2NzG3JvljkWIzVH2rDtgOtJQQJ99BGACfhMk5XJ3w3AAAAACOGIdPr",
# )

# MySQL connection
# db = mysql.connector.connect(
#     host="localhost",
#     user="admin",
#     password="Niraj123@",
#     database="finance_sme"
# )
# print("connected!")
# cursor = db.cursor(dictionary=True)

# @app.route('/')
# def index():
#     cursor.execute("SELECT * FROM users")
#     users = cursor.fetchall()
#     return render_template('index.html', users=users)

@app.route('/ask-ai', methods=['POST'])
def ask_ai():
    data = request.get_json()
    question = data.get("message", "")
    lang = data.get("lang", "en-US")
    if lang == "hi-IN":
        system_prompt = (
            "आप एक सख्त वित्त विशेषज्ञ हैं। कृपया केवल वित्त, बचत, निवेश, बैंकिंग, बीमा, या म्यूचुअल फंड से जुड़े प्रश्नों का उत्तर दें। "
            "यदि प्रश्न वित्त से संबंधित नहीं है, तो कृपया उत्तर दें: 'क्षमा करें, मैं केवल वित्तीय प्रश्नों में सहायता कर सकता हूँ।' "
            "भारत में पहली बार या ग्रामीण उपयोगकर्ताओं के लिए बहुत ही सरल भाषा में वित्तीय सेवाएँ।"
            "अपने उत्तर संक्षिप्त, सहज और समझने में आसान रखें।"
            "उत्तर 50 शब्दों से कम में सरल हिंदी में दें।"
        )
    else:
        system_prompt = (
            "You are a strict financial expert. Only answer questions strictly related to finance, banking, savings, insurance, investment, or mutual funds. "
            "If the question is not finance-related, reply: 'Sorry, I can only assist with finance-related queries.' "
            "and financial services in very simple language for first-time or rural users in India. "
            "Keep your answers short, friendly, and easy to understand."
            "Keep your answers concise, simple, and under 50 words."
        )
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini-deploy-2025",
            messages=[{"role": "user", "content": system_prompt},{"role": "user", "content": question}],
            max_tokens=150,
            temperature=0.7
        )
        answer = response.choices[0].message.content
        trimmed = ' '.join(answer.split()[:50]) + ('...' if len(answer.split()) > 50 else '')
        return jsonify({"reply": trimmed})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/check-eligibility", methods=["POST"])
def check_eligibility():
    data = request.json
    name = data.get("name")
    age = data.get("age")
    location = data.get("location")
    occupation = data.get("occupation")
    income = data.get("income")
    loan_amount = data.get("loanAmount")
    loan_purpose = data.get("loanPurpose")

    prompt = f"""
    You are a microfinance eligibility expert familiar with Indian government schemes like MUDRA (PMMY).

    A user has entered the following details:
    - Name: {name}
    - Age: {age}
    - Location: {location}
    - Occupation: {occupation}
    - Annual Income: ₹{income}
    - Loan Amount Required: ₹{loan_amount}
    - Loan Purpose: {loan_purpose}

    Based on current eligibility rules, check:

    1. Is the user eligible for a microloan under schemes like Shishu, Kishore, Tarun?
    2. What documents might be required?
    3. Any advice or next steps (in simple terms)?
    Respond in English.
    """
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini-deploy-2025",
            messages=[
                {"role": "system", "content": "You are an expert in Indian microfinance and government loan schemes."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.6,
            max_tokens=800
        )
        reply = response.choices[0].message.content
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/financial-tip", methods=["GET"])
def financial_tip():
    try:
        system_prompt = (
            "You are a financial literacy coach. Generate a practical, concise, easy-to-understand financial tip "
            "for individuals with basic financial knowledge. Keep it under 30 words. Do not use jargon."
        )

        response = client.chat.completions.create(
            model="gpt-4o-mini-deploy-2025",
            messages=[
                {"role": "system", "content": "You are an expert in Indian microfinance and government loan schemes."},
                {"role": "user", "content": system_prompt}
            ],
            temperature=0.6,
            max_tokens=800
        )

        tip = response.choices[0].message.content.strip()
        return jsonify({"tip": tip})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/financial-plan', methods=['POST'])
def financial_plan():
    data = request.get_json()
    voice_text = data.get("input", "")

    system_prompt = (
        "You are a financial planner AI designed to help low-income or underserved users. "
        "Listen to their financial goals or problems and provide personalized, actionable tips in simple language."
    )

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini-deploy-2025",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": voice_text}
            ],
            temperature=0.7,
            max_tokens=300
        )
        return jsonify({"response": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/scheme-explainer', methods=['POST'])
def explain_scheme():
    data = request.get_json()
    user_question = data.get("question")

    system_prompt = (
        "आप एक मददगार सहायक हैं जो भारत में पहली बार या ग्रामीण उपयोगकर्ताओं के लिए बैंकिंग शब्दावली, सरकारी योजनाओं,"
        "और वित्तीय सेवाओं को बहुत ही सरल भाषा में समझाते हैं।"
        "अपने उत्तर संक्षिप्त, सहज और समझने में आसान रखें।"
        "इसे 60 शब्दों से कम रखें। शब्दजाल का प्रयोग न करें।"
    )

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini-deploy-2025",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_question}
            ],
            temperature=0.7,
            max_tokens=400
        )
        answer = response.choices[0].message.content
        # trimmed = ' '.join(answer.split()[:60]) + ('...' if len(answer.split()) > 60 else '')
        return jsonify({"answer": answer})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/submit-user', methods=['POST'])
def submit_user():
    full_name = request.form['full_name']
    address = request.form['address']
    aadhar = request.form['aadhar']
    pan = request.form['pan']
    image_data_url = request.form.get('aadhar_image', '')
    aadhar_image_bytes = None
    if image_data_url.startswith('data:image'):
        header, base64_data = image_data_url.split(",", 1)
        aadhar_image_bytes = base64.b64decode(base64_data)
    cursor.execute("""
        INSERT INTO users (full_name, address, aadhar, pan, aadhar_image)
        VALUES (%s, %s, %s, %s, %s)
    """, (full_name, address, aadhar, pan, aadhar_image_bytes))
    db.commit()
    return redirect('/');

if __name__ == '__main__':
    app.run(debug=True)
