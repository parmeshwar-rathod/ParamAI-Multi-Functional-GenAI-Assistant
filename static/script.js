
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const sendButton = document.getElementById("send-button");
const welcomeScreen = document.getElementById("welcome-screen");
const newChatButton = document.getElementById("new-chat-button");
const historyNote = document.getElementById("history-note");
const sidebarToggle = document.getElementById("sidebar-toggle");
const appLayout = document.querySelector(".app-layout");

let currentChatId = null;

function showChat() {
    welcomeScreen.style.display = "none";
    chatMessages.style.display = "flex";
}

function showWelcome() {
    chatMessages.replaceChildren();
    chatMessages.style.display = "none";
    welcomeScreen.style.display = "block";
}







// function addMessage(role, content, formattedContent = null, attachmentName = null) {
//     showChat();

//     const messageDiv = document.createElement("div");
//     messageDiv.className = `message ${role}-message`;

//     const bubble = document.createElement("div");
//     bubble.className = "message-bubble";

//     if (role === "ai" || role === "assistant") {
//         bubble.classList.add("ai-copy-container");

//         const messageText = document.createElement("div");
//         messageText.className = "message-text";

//         if (formattedContent) {
//             messageText.innerHTML = formattedContent;
//         } else {
//             messageText.innerHTML = marked.parse(content);
//         }

//         const copyButton = document.createElement("button");
//         copyButton.type = "button";
//         copyButton.className = "copy-button";
//         copyButton.title = "Copy answer";
//         copyButton.setAttribute("aria-label", "Copy answer");

//         const copyIcon = `
//             <svg xmlns="http://www.w3.org/2000/svg"
//                  width="16" height="16" viewBox="0 0 24 24"
//                  fill="none" stroke="currentColor"
//                  stroke-width="1.8" stroke-linecap="round"
//                  stroke-linejoin="round" aria-hidden="true">
//                 <rect x="8" y="8" width="12" height="12" rx="2"></rect>
//                 <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path>
//             </svg>
//         `;

//         copyButton.innerHTML = copyIcon;

//         copyButton.addEventListener("click", async () => {
//             try {
//                 await navigator.clipboard.writeText(content);
//                 copyButton.title = "Copied!";
//                 copyButton.textContent = "✓";
//             } catch (error) {
//                 copyButton.title = "Copy failed";
//             }

//             setTimeout(() => {
//                 copyButton.title = "Copy answer";
//                 copyButton.innerHTML = copyIcon;
//             }, 1200);
//         });

//         bubble.appendChild(messageText);
//         bubble.appendChild(copyButton);   
//     } else {
//     bubble.textContent = content;

//     if (attachmentName) {
//         const fileName = document.createElement("div");
//         fileName.textContent = `📄 ${attachmentName}`;
//         fileName.style.marginTop = "8px";
//         fileName.style.fontSize = "13px";
//         fileName.style.opacity = "0.8";

//         bubble.appendChild(fileName);
//     }
// }




//     messageDiv.appendChild(bubble);
//     chatMessages.appendChild(messageDiv);
//     chatMessages.scrollTop = chatMessages.scrollHeight;
// }



function addMessage(role, content, formattedContent = null, attachmentName = null) {
    showChat();

    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${role}-message`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    let updateContent = null;

    if (role === "ai" || role === "assistant") {
        bubble.classList.add("ai-copy-container");

        const messageText = document.createElement("div");
        messageText.className = "message-text";

        if (formattedContent) {
            messageText.innerHTML = formattedContent;
        } else {
            messageText.innerHTML = marked.parse(content);
        }

        let currentContent = content;

        updateContent = (newContent, renderMarkdown = true) => {
            currentContent = newContent;

            if (renderMarkdown) {
                messageText.innerHTML = marked.parse(newContent);
            } else {
                messageText.textContent = newContent;
            }

            chatMessages.scrollTop = chatMessages.scrollHeight;
        };

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "copy-button";
        copyButton.title = "Copy answer";
        copyButton.setAttribute("aria-label", "Copy answer");

        const copyIcon = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="16" height="16" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2"></rect>
                <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path>
            </svg>
        `;

        copyButton.innerHTML = copyIcon;

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(currentContent);
                copyButton.title = "Copied!";
                copyButton.textContent = "✓";
            } catch (error) {
                copyButton.title = "Copy failed";
            }

            setTimeout(() => {
                copyButton.title = "Copy answer";
                copyButton.innerHTML = copyIcon;
            }, 1200);
        });

        bubble.appendChild(messageText);
        bubble.appendChild(copyButton);

    } else {
        bubble.textContent = content;

        if (attachmentName) {
            const fileName = document.createElement("div");
            fileName.textContent = `📄 ${attachmentName}`;
            fileName.style.marginTop = "8px";
            fileName.style.fontSize = "13px";
            fileName.style.opacity = "0.8";

            bubble.appendChild(fileName);
        }
    }

    messageDiv.appendChild(bubble);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return updateContent;
}








async function loadChatList() {
    try {
        const response = await fetch("/chats");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not load conversations.");
        }

        const historySection = document.querySelector(".history-section");

        historySection
            .querySelectorAll(".chat-history-row, .chat-history-item")
            .forEach(item => item.remove());

        const note = document.getElementById("history-note");
        note.style.display = data.chats.length ? "none" : "block";

        data.chats.forEach(chat => {
            const row = document.createElement("div");
            row.className = "chat-history-row";

            const item = document.createElement("button");
            item.className = "sidebar-item chat-history-item";
            item.type = "button";
            item.title = chat.title;
            item.textContent = chat.title;

            if (chat.current) {
                item.classList.add("active");
            }

            item.addEventListener("click", () => openChat(chat.id));

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-chat-button";
            deleteButton.type = "button";
            deleteButton.title = "Delete conversation";
            deleteButton.setAttribute(
                "aria-label",
                `Delete ${chat.title}`
            );

            deleteButton.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg"
                     width="17" height="17" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="1.8" stroke-linecap="round"
                     stroke-linejoin="round">
                    <path d="M3 6h18"/>
                    <path d="M8 6V4h8v2"/>
                    <path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v5"/>
                    <path d="M14 11v5"/>
                </svg>
            `;

            deleteButton.addEventListener("click", async event => {
                event.stopPropagation();

                const confirmed = confirm(
                    `Are you sure you want to delete "${chat.title}"?`
                );

                if (!confirmed) {
                    return;
                }

                deleteButton.disabled = true;

                try {
                    const deleteResponse = await fetch(
                        `/delete-chat/${encodeURIComponent(chat.id)}`,
                        { method: "DELETE" }
                    );

                    const result = await deleteResponse.json();

                    if (!deleteResponse.ok) {
                        throw new Error(
                            result.error || "Could not delete conversation."
                        );
                    }

                    if (currentChatId === chat.id) {
                        currentChatId = result.current_chat_id;
                        showWelcome();
                        userInput.value = "";
                        userInput.style.height = "auto";
                    }

                    await loadChatList();

                } catch (error) {
                    alert(error.message);
                    deleteButton.disabled = false;
                }
            });

            row.appendChild(item);
            row.appendChild(deleteButton);
            historySection.appendChild(row);
        });

    } catch (error) {
        console.error("Failed to load chat history:", error);
    }
}









async function sendMessage(query) {
    query = query.trim();

    if ((!query && !selectedPdf) || sendButton.disabled) {
        return;
    }

    if (!query && selectedPdf) {
        query = "Summarize this PDF and explain its main points.";
    }

    addMessage("user", query, null, selectedPdf ? selectedPdf.name : null);

    userInput.value = "";
    userInput.style.height = "24px";
    userInput.style.overflowY = "hidden";

    sendButton.disabled = true;

    let streamingMessage = null;

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: query })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Something went wrong.");
        }

        if (!response.body) {
            throw new Error("Streaming is not supported by this browser.");
        }

        streamingMessage = addMessage("ai", "");

        let fullResponse = "";
        let chatData = null;

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        const processLine = (line) => {
            if (!line.trim()) return;

            const event = JSON.parse(line);

            if (event.type === "chunk") {
                fullResponse += event.text;
                streamingMessage(fullResponse, false);

            } else if (event.type === "done") {
                chatData = event;

            } else if (event.type === "error") {
                throw new Error(event.error || "Something went wrong.");
            }
        };

        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split("\n");
            buffer = lines.pop();

            for (const line of lines) {
                processLine(line);
            }
        }

        buffer += decoder.decode();

        if (buffer.trim()) {
            processLine(buffer);
        }

        if (!chatData) {
            throw new Error("The response stream ended unexpectedly.");
        }

        const saveResponse = await fetch("/save-response", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                chat_id: chatData.chat_id,
                response: fullResponse
            })
        });

        const saveData = await saveResponse.json();

        if (!saveResponse.ok) {
            throw new Error(saveData.error || "Could not save the response.");
        }

        currentChatId = chatData.chat_id;

        streamingMessage(fullResponse, true);

        historyNote.textContent =
            "Your current conversation appears here.";

        await loadChatList();

    } catch (error) {
        if (streamingMessage) {
            streamingMessage(`Error: ${error.message}`, false);
        } else {
            addMessage("ai", `Error: ${error.message}`);
        }

    } finally {
        userInput.value = "";
        userInput.style.height = "24px";
        userInput.style.overflowY = "hidden";

        sendButton.disabled = false;
        updatePdfComposerButton();
        userInput.focus();
    }
}





async function openChat(chatId) {
    if (sendButton.disabled) {
        return;
    }

    try {
        const response = await fetch(`/chats/${encodeURIComponent(chatId)}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not open this conversation.");
        }

        currentChatId = data.chat_id;
        chatMessages.replaceChildren();

        if (data.messages.length === 0) {
            showWelcome();
        } else {
            welcomeScreen.style.display = "none";
            chatMessages.style.display = "flex";

            data.messages.forEach(message => {
                const role = message.role === "user" ? "user" : "ai";
                addMessage(role, message.content);
            });
        }

        await loadChatList();
    } catch (error) {
        alert(error.message);
    }
}

chatForm.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(userInput.value);
});

newChatButton.addEventListener("click", async () => {
    if (sendButton.disabled) {
        return;
    }

    try {
        const response = await fetch("/new-chat", {
            method: "POST"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not create a new chat.");
        }

        currentChatId = data.chat_id;
        showWelcome();
        userInput.value = "";
        userInput.focus();

        await loadChatList();
    } catch (error) {
        alert(error.message);
    }
});

sidebarToggle.addEventListener("click", () => {
    appLayout.classList.toggle("sidebar-collapsed");
});



userInput.addEventListener("input", () => {
    userInput.style.height = "24px";
    userInput.style.height = `${Math.min(userInput.scrollHeight, 160)}px`;

    userInput.style.overflowY =
        userInput.scrollHeight > 160 ? "auto" : "hidden";

    updateComposerButton();    
});


userInput.addEventListener("keydown", (event) => {
    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

loadChatList();





// Enables voice input so users can speak questions instead of typing them.

const micButton = document.getElementById("mic-button");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

function updateComposerButton() {
    const hasText = userInput.value.trim().length > 0;

    micButton.hidden = hasText;
    sendButton.hidden = !hasText;
}

updateComposerButton();

userInput.addEventListener("input", updateComposerButton);

if (micButton && SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    let isListening = false;

    micButton.addEventListener("click", () => {
        if (isListening) return;

        try {
            recognition.start();
        } catch (error) {
            console.error("Could not start microphone:", error);
        }
    });

    recognition.onstart = () => {
        isListening = true;
        micButton.classList.add("listening");
        micButton.title = "Listening...";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();

        if (transcript) {
            const existingText = userInput.value.trim();

            userInput.value = existingText
                ? `${existingText} ${transcript}`
                : transcript;

            userInput.dispatchEvent(
                new Event("input", { bubbles: true })
            );

            userInput.focus();
        }
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
    };

    recognition.onend = () => {
        isListening = false;
        micButton.classList.remove("listening");
        micButton.title = "Speak your question";
    };
} else if (micButton) {
    micButton.title = "Speech recognition is not supported in this browser";
    micButton.disabled = true;
}





// Upload PDFs button
const uploadButton = document.getElementById("upload-button");
const pdfUpload = document.getElementById("pdf-upload");
const pdfAttachment = document.getElementById("pdf-attachment");
const pdfFilename = document.getElementById("pdf-filename");
const removePdfButton = document.getElementById("remove-pdf");

let selectedPdf = null;
let uploadedPdfName = null;
let isPdfUploading = false;


function updatePdfComposerButton() {
    if (selectedPdf) {
        micButton.hidden = true;
        sendButton.hidden = false;
    } else {
        updateComposerButton();
    }
}




uploadButton.addEventListener("click", () => {
    pdfUpload.click();
});

pdfUpload.addEventListener("change", async () => {
    const file = pdfUpload.files[0];

    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        alert("Please select a PDF file.");
        pdfUpload.value = "";
        return;
    }

    selectedPdf = file;
    pdfFilename.textContent = file.name;
    pdfAttachment.hidden = false;

    isPdfUploading = true;
    uploadButton.disabled = true;
    sendButton.disabled = true;

    try {
        const formData = new FormData();
        formData.append("pdf", file);

        const response = await fetch("/upload-pdf", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "PDF upload failed.");
        }

        uploadedPdfName = data.filename;

        addMessage(
            "user",
            "PDF uploaded successfully.",
            null,
            uploadedPdfName
        );

        selectedPdf = null;
        pdfUpload.value = "";
        pdfFilename.textContent = "";
        pdfAttachment.hidden = true;

    } catch (error) {
        alert(error.message);
        selectedPdf = null;
        pdfUpload.value = "";
        pdfFilename.textContent = "";
        pdfAttachment.hidden = true;

    } finally {
        isPdfUploading = false;
        uploadButton.disabled = false;
        sendButton.disabled = false;
        updatePdfComposerButton();
    }
});

removePdfButton.addEventListener("click", () => {
    selectedPdf = null;
    pdfUpload.value = "";
    pdfFilename.textContent = "";
    pdfAttachment.hidden = true;
    updatePdfComposerButton();
});