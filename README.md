# ✦ Param AI – AI-Powered Q&A Chatbot

Param AI is an AI-powered conversational chatbot built using Python, Flask, LangChain, and Google Gemini 2.5 Flash. It provides an interactive platform where users can ask questions, receive AI-generated answers, upload PDF documents for question answering, and maintain conversation history.

## 🚀 Project Overview

Param AI combines the capabilities of Large Language Models (LLMs) with a user-friendly web interface to provide an intelligent question-answering experience.

The application uses Google Gemini 2.5 Flash through LangChain to generate contextual responses. It also supports PDF-based question answering, allowing users to upload documents and ask questions about their content.

## ✨ Key Features

- **AI-Powered Conversations:** Get intelligent responses using Google Gemini 2.5 Flash.
- **PDF Upload and Q&A:** Upload PDF documents and ask questions based on their content.
- **Conversation History:** Access previous conversations.
- **New Chat:** Start a fresh conversation whenever needed.
- **Voice Input:** Ask questions using microphone-based speech recognition.
- **Markdown Responses:** Display structured AI responses with Markdown formatting.
- **Interactive Web Interface:** Clean, responsive, and user-friendly chatbot design.
- **Session Management:** Maintain conversation sessions using Flask server-side sessions.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| LangChain | LLM integration and prompt management |
| Google Gemini 2.5 Flash | AI language model |
| HTML5 | Frontend structure |
| CSS3 | User interface styling |
| JavaScript | Frontend interactions |
| PyPDF | PDF text extraction |
| SpeechRecognition API | Voice input |
| Python-dotenv | Environment variable management |

## 📁 Project Structure

```text
Param AI/
│
├── app.py
├── .env
├── README.md
├── requirements.txt
│
├── flask_session/
│
├── notebooks/
│   └── Jupyter Notebook files
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
├── uploads/
│
└── env/
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/Param-AI.git
```

### 2. Navigate to the Project Directory

```bash
cd Param-AI
```

### 3. Create a Virtual Environment

```bash
python -m venv env
```

### 4. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.\env\Scripts\Activate.ps1
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file in the project root directory and add your Google Gemini API key:

```env
GOOGLE_API_KEY=your_google_gemini_api_key
FLASK_SECRET_KEY=your_secret_key
```

Keep your actual API keys private. Never upload your `.env` file to GitHub.

### 7. Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

## 💡 How to Use

1. Open Param AI in your browser.
2. Enter a question in the chat input box.
3. Receive an AI-generated response.
4. Upload a PDF document to ask questions about its content.
5. Use the microphone button to enter questions through voice input.
6. Start new conversations and access previous chat history.

## 🔐 Security

- API keys are managed through environment variables.
- Sensitive configuration files should not be committed to GitHub.
- Uploaded documents and session data should be handled securely.

## 🔮 Future Improvements

- Advanced PDF retrieval using Retrieval-Augmented Generation (RAG).
- Support for multiple PDF documents.
- Improved document retrieval and source references.
- Cloud deployment and scalability improvements.

## 👨‍💻 Author

**Parmeshwar Rathod**

GitHub: https://github.com/parmeshwar-rathod

---

*Param AI – Making AI-powered conversations simple and accessible.*