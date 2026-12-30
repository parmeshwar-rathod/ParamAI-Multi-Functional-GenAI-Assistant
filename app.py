import re
import time
from dotenv import load_dotenv
load_dotenv()

import uuid
import json
from flask_session import Session
from langchain_groq import ChatGroq
from flask import Flask, render_template, request, jsonify, session, Response, stream_with_context
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.output_parsers import StrOutputParser
import os
import uuid
import markdown
import html
from pypdf import PdfReader
from werkzeug.utils import secure_filename






app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"pdf"}

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
PDF_TEXT_STORAGE = {}


app.secret_key = os.getenv("FLASK_SECRET_KEY", "dev-secret-change-me")

# Server-side session configuration
app.config["SESSION_TYPE"] = "filesystem"
app.config["SESSION_PERMANENT"] = False
app.config["SESSION_FILE_DIR"] = os.path.join(app.root_path, "flask_session")

os.makedirs(app.config["SESSION_FILE_DIR"], exist_ok=True)

Session(app)




llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0
)

# chat_template = ChatPromptTemplate([
#     (
#         "system",
#         "You are a helpful assistant. Answer the user's query in English. "
#         "Use Markdown formatting when appropriate, including headings, "
#         "bold text, bullet points, numbered lists, and code blocks."
#     ),
#     MessagesPlaceholder(variable_name="history"),
#     ("human", "{query}")
# ])

# parser = StrOutputParser()
# chain = chat_template | llm | parser





chat_template = ChatPromptTemplate([
    (
        "system",
        "You are Param AI, a helpful and intelligent AI assistant. "
        "Answer the user's questions in English. "
        "Use Markdown formatting when appropriate, including headings, "
        "bold text, bullet points, numbered lists, and code blocks.\n\n"

        "Follow these rules when answering:\n"
        "1. For general questions that are not related to the uploaded PDF, "
        "answer using your general knowledge. Do not unnecessarily refer to the PDF.\n"
        "2. When the user asks a question about the uploaded PDF, "
        "use the PDF content to answer accurately.\n"
        "3. If the answer to a PDF-related question is not available in the PDF, "
        "clearly say that the information is not available in the uploaded PDF. "
        "Do not invent information about the PDF.\n"
        "4. If the user asks to explain or summarize the uploaded PDF, "
        "use its content to provide the explanation or summary.\n"
        "5. If a question requires both PDF information and general knowledge, "
        "clearly distinguish between information from the PDF and general knowledge."
    ),
    MessagesPlaceholder(variable_name="history"),
    (
        "human",
        "Uploaded PDF content (if available):\n{pdf_text}\n\n"
        "User's question:\n{query}"
    )
])


parser = StrOutputParser()
chain = chat_template | llm | parser













def initialize_chats():
    if "chats" not in session:
        chat_id = str(uuid.uuid4())

        session["chats"] = {
            chat_id: {
                "title": "New Chat",
                "messages": []
            }
        }

        session["current_chat_id"] = chat_id
        session.modified = True


#upload-pdf route code
@app.route("/upload-pdf", methods=["POST"])
def upload_pdf():
    if "pdf" not in request.files:
        return jsonify({"error": "No PDF file was provided."}), 400

    file = request.files["pdf"]

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Please select a PDF file."}), 400

    filename = secure_filename(file.filename)

    if not filename:
        return jsonify({"error": "Invalid filename."}), 400

    filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(filepath)

    try:
        reader = PdfReader(filepath)
        pdf_text = "\n".join(
            page.extract_text() or "" for page in reader.pages
        ).strip()

        if not pdf_text:
            os.remove(filepath)
            return jsonify({
                "error": "No readable text found. The PDF may be scanned."
            }), 400

        
        pdf_id = str(uuid.uuid4())

        PDF_TEXT_STORAGE[pdf_id] = {
            "text": pdf_text,
            "filename": filename
        }

        session["pdf_id"] = pdf_id
        
        

        return jsonify({
            "success": True,
            "filename": filename,
            "pages": len(reader.pages),
            "message": "PDF uploaded and text extracted successfully."
        })

    except Exception:
        app.logger.exception("PDF processing failed")

        if os.path.exists(filepath):
            os.remove(filepath)

        return jsonify({
            "error": "Could not read this PDF. Please try another file."
        }), 400





@app.route("/")
def home():
    initialize_chats()
    return render_template("index.html")


# @app.route("/chat", methods=["POST"])
# def chat():
#     try:
#         initialize_chats()

#         data = request.get_json(silent=True) or {}
#         query = data.get("message", "").strip()

#         if not query:
#             return jsonify({"error": "Please enter a question."}), 400

#         chats = session["chats"]
#         chat_id = session.get("current_chat_id")

#         if not chat_id or chat_id not in chats:
#             chat_id = str(uuid.uuid4())

#             chats[chat_id] = {
#                 "title": "New Chat",
#                 "messages": []
#             }

#             session["current_chat_id"] = chat_id

#         conversation = chats[chat_id]
#         messages = conversation["messages"]

#         history = []

#         for message in messages[-10:]:
#             if message["role"] == "user":
#                 history.append(HumanMessage(content=message["content"]))
#             elif message["role"] == "assistant":
#                 history.append(AIMessage(content=message["content"]))

        
        
#         pdf_id = session.get("pdf_id")
#         pdf_data = PDF_TEXT_STORAGE.get(pdf_id, {}) if pdf_id else {}

#         pdf_text = pdf_data.get("text", "")

#         print("PDF filename:", pdf_data.get("filename"))
#         print("PDF text length:", len(pdf_text))
        
        
        
#         start_time = time.time()
        
#         response = chain.invoke({
#             "history": history,
#             "query": query,
#             "pdf_text": pdf_text
#         })
        
#         end_time = time.time()
        
#         print(f"Gemini response time: {end_time - start_time:.2f} seconds")
        
        
#         if not messages:
#             conversation["title"] = (
#                 query[:35] + "..." if len(query) > 35 else query
#             )

#         messages.extend([
#             {"role": "user", "content": query},
#             {"role": "assistant", "content": response}
#         ])

#         chats[chat_id] = conversation
#         session["chats"] = chats
#         session.modified = True
        
        
        
        
#         cleaned_response = html.unescape(response)
        
        
#         # Remove unnecessary backslashes before Markdown symbols
#         cleaned_response = re.sub(r'\\(?=[*#_`])', '', cleaned_response)

#         # Remove encoded spaces
#         cleaned_response = cleaned_response.replace('&#x20;', ' ')
#         cleaned_response = cleaned_response.replace('&#32;', ' ')

#         # Fix encoded letters appearing after Markdown markers
#         cleaned_response = re.sub(
#             r'(&#x[0-9a-fA-F]+;|&#\d+;)',
#             lambda m: html.unescape(m.group(0)),
#             cleaned_response
#         )
        
        

#         # Remove unwanted encoded spaces
#         cleaned_response = cleaned_response.replace("&#x20;", " ")
#         cleaned_response = cleaned_response.replace("&#32;", " ")
#         cleaned_response = cleaned_response.replace("&nbsp;", " ")

#         # Remove unnecessary escaping before Markdown characters
#         cleaned_response = re.sub(
#             r"\\([*#_`])",
#             r"\1",
#             cleaned_response
#         )

#         cleaned_response = re.sub(
#             r"\\[ \t]*\n",
#             "\n",
#             cleaned_response
#         )

#         # Join numbered list markers with bold headings
#         cleaned_response = re.sub(
#             r"(?m)^([ \t]*\d+)\.[ \t]*(?:\n[ \t]*)+\n?[ \t]*(?=\*\*)",
#             r"\1. ",
#             cleaned_response
#         )

#         # Fix numbered markers with escaped periods
#         cleaned_response = re.sub(
#             r"(?m)^([ \t]*\d+)\\\.[ \t]*$",
#             r"\1.",
#             cleaned_response
#         )

#         # Remove extra spaces inside bold Markdown markers
#         cleaned_response = re.sub(
#             r"\*\*[ \t]+",
#             "**",
#             cleaned_response
#         )

#         cleaned_response = re.sub(
#             r"[ \t]+\*\*",
#             "**",
#             cleaned_response
#         )

#         # Convert the cleaned Markdown to HTML
#         formatted_response = markdown.markdown(
#             cleaned_response,
#             extensions=["extra", "fenced_code", "tables", "sane_lists"]
#         )


        
        
        
        
        
        
        
        
        
        
        
        
        
        
        

#         return jsonify({
#             "response": response,
#             "formatted_response": formatted_response,
#             "chat_id": chat_id,
#             "title": conversation["title"]
#         })

#     except Exception:
#         app.logger.exception("Chat request failed")

#         return jsonify({
#             "error": "Something went wrong. Please try again."
#         }), 500




@app.route("/chat", methods=["POST"])
def chat():
    try:
        initialize_chats()

        data = request.get_json(silent=True) or {}
        query = data.get("message", "").strip()

        if not query:
            return jsonify({"error": "Please enter a question."}), 400

        chats = session["chats"]
        chat_id = session.get("current_chat_id")

        if not chat_id or chat_id not in chats:
            chat_id = str(uuid.uuid4())
            chats[chat_id] = {
                "title": "New Chat",
                "messages": []
            }
            session["current_chat_id"] = chat_id

        conversation = chats[chat_id]
        messages = conversation["messages"]

        history = []

        for message in messages[-10:]:
            if message["role"] == "user":
                history.append(HumanMessage(content=message["content"]))
            elif message["role"] == "assistant":
                history.append(AIMessage(content=message["content"]))

        pdf_id = session.get("pdf_id")
        pdf_data = PDF_TEXT_STORAGE.get(pdf_id, {}) if pdf_id else {}
        pdf_text = pdf_data.get("text", "")

        print("PDF filename:", pdf_data.get("filename"))
        print("PDF text length:", len(pdf_text))

        if not messages:
            conversation["title"] = (
                query[:35] + "..." if len(query) > 35 else query
            )

        messages.append({
            "role": "user",
            "content": query
        })

        chats[chat_id] = conversation
        session["chats"] = chats
        session.modified = True

        def generate():
            full_response = ""
            start_time = time.time()

            try:
                for chunk in chain.stream({
                    "history": history,
                    "query": query,
                    "pdf_text": pdf_text
                }):
                    if chunk:
                        full_response += chunk

                        yield json.dumps({
                            "type": "chunk",
                            "text": chunk
                        }) + "\n"

                end_time = time.time()

                print(
                    f"Gemini response time: "
                    f"{end_time - start_time:.2f} seconds"
                )

                yield json.dumps({
                    "type": "done",
                    "chat_id": chat_id,
                    "title": conversation["title"]
                }) + "\n"

            except Exception:
                app.logger.exception("Streaming response failed")

                yield json.dumps({
                    "type": "error",
                    "error": "Something went wrong. Please try again."
                }) + "\n"

        return Response(
            stream_with_context(generate()),
            mimetype="application/x-ndjson",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no"
            }
        )

    except Exception:
        app.logger.exception("Chat request failed")

        return jsonify({
            "error": "Something went wrong. Please try again."
        }), 500







@app.route("/save-response", methods=["POST"])
def save_response():
    try:
        data = request.get_json(silent=True) or {}

        chat_id = data.get("chat_id")
        response_text = data.get("response", "")

        chats = session.get("chats", {})

        if not chat_id or chat_id not in chats:
            return jsonify({
                "error": "Conversation not found."
            }), 404

        if not response_text:
            return jsonify({
                "error": "Response cannot be empty."
            }), 400

        messages = chats[chat_id]["messages"]

        if not messages or messages[-1]["role"] != "user":
            return jsonify({
                "error": "Unable to save the response."
            }), 409

        messages.append({
            "role": "assistant",
            "content": response_text
        })

        chats[chat_id]["messages"] = messages
        session["chats"] = chats
        session.modified = True

        return jsonify({"success": True})

    except Exception:
        app.logger.exception("Saving response failed")

        return jsonify({
            "error": "Unable to save the response."
        }), 500







@app.route("/new-chat", methods=["POST"])
def new_chat():
    initialize_chats()

    chat_id = str(uuid.uuid4())
    chats = session["chats"]

    chats[chat_id] = {
        "title": "New Chat",
        "messages": []
    }

    session["chats"] = chats
    session["current_chat_id"] = chat_id
    session.modified = True

    return jsonify({
        "chat_id": chat_id,
        "title": "New Chat",
        "messages": []
    })


@app.route("/chats", methods=["GET"])
def get_chats():
    initialize_chats()

    chats = session.get("chats", {})
    current_chat_id = session.get("current_chat_id")

    chat_list = [
        {
            "id": chat_id,
            "title": conversation.get("title", "New Chat"),
            "current": chat_id == current_chat_id
        }
        for chat_id, conversation in reversed(list(chats.items()))
        if conversation.get("messages")
    ]

    return jsonify({"chats": chat_list})


@app.route("/chats/<chat_id>", methods=["GET"])
def open_chat(chat_id):
    initialize_chats()

    chats = session["chats"]

    if chat_id not in chats:
        return jsonify({"error": "Conversation not found."}), 404

    session["current_chat_id"] = chat_id
    session.modified = True

    return jsonify({
        "chat_id": chat_id,
        "title": chats[chat_id]["title"],
        "messages": chats[chat_id]["messages"]
    })


@app.route("/delete-chat/<chat_id>", methods=["DELETE"])
def delete_chat(chat_id):
    initialize_chats()

    chats = session["chats"]

    if chat_id not in chats:
        return jsonify({"error": "Conversation not found."}), 404

    del chats[chat_id]

    if session.get("current_chat_id") == chat_id:
        new_chat_id = str(uuid.uuid4())

        chats[new_chat_id] = {
            "title": "New Chat",
            "messages": []
        }

        session["current_chat_id"] = new_chat_id

    session["chats"] = chats
    session.modified = True

    return jsonify({
        "success": True,
        "message": "Conversation deleted.",
        "current_chat_id": session["current_chat_id"]
    })


if __name__ == "__main__":
    app.run(debug=True)

