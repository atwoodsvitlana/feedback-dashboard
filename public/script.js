const feedbackList = document.querySelector("#feedback-list");
const statusSection = document.querySelector("#status");
const form = document.querySelector("#feedback-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");
const submitBtn = document.querySelector("#submit-btn");
const cancelBtn = document.querySelector("#cancel-btn");

let editingId = null;


let statusTimer;

const showStatus = (message) => {
    clearTimeout(statusTimer);

    statusSection.textContent = message;

    statusTimer = setTimeout(() => {
        statusSection.textContent = "";
    }, 3000);
};

const handleGet = async () => {
    statusSection.textContent = "Loading feedback";
    feedbackList.replaceChildren();

    try {

        const res = await fetch("https://feedback-dashboard-1ws7.onrender.com/api/feedback");

        if(!res.ok) {
            throw new Error("Failed to fetch messages");
        }

        const data = await res.json();

        statusSection.textContent = "";

        renderFeedback(data.feedback);

    } catch(err) {
        statusSection.textContent = err.message;
    }
};

const handlePost = async (e) => {
    e.preventDefault();

    const formData = Object.fromEntries(new FormData(form));

    try {
        submitBtn.disabled = true;
        const res = await fetch("https://feedback-dashboard-1ws7.onrender.com/api/feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || "Failed to save the feedback.");
        }

        const data = await res.json();
        renderFeedback(data.feedback);

        form.reset();
        showStatus(data.message);

    } catch (err) {
        statusSection.textContent = err.message;
    } finally {
        submitBtn.disabled = false;
    }
};


const handleDelete = async (id, deleteBtn) => {

    if (!confirm("Are you sure you want to delete this feedback?")) {
        return;
    }

    try {
        deleteBtn.disabled = true;
        const res = await fetch(`https://feedback-dashboard-1ws7.onrender.com/api/feedback/${id}`, {
            method: "DELETE"
        });

        if(!res.ok) {
            const data = await res.json();
            throw new Error(data.message);
        }

        const data = await res.json();

        renderFeedback(data.feedback);
        showStatus(data.message);
        
    } catch (err) {
        statusSection.textContent = err.message;
    } 
};

const handlePut = async (e, id) => {
    e.preventDefault();

    const formData = Object.fromEntries(new FormData(form));

    try {
        submitBtn.disabled = true;
        const res = await fetch(`https://feedback-dashboard-1ws7.onrender.com/api/feedback/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        })

        if(!res.ok){
            const data = await res.json()
            throw new Error(data.message);
        }

        const data = await res.json();
        renderFeedback(data.feedback);

        resetEdit();

        showStatus(data.message);

    } catch(err) {
        statusSection.textContent = err.message;
    } finally {
        submitBtn.disabled = false;
    }
}


const renderFeedback = (arr) => {

    statusSection.textContent = "";

    feedbackList.replaceChildren();

    if(arr.length === 0) {
        statusSection.textContent = "No feedback yet.";
        return;
    }

        arr.forEach(({ id, name, email, rating, message }) => {
            const feedbackCard = document.createElement("div");
            feedbackCard.classList.add("feedback-card");

            const feedbackName = document.createElement("p");
            feedbackName.textContent = name;

            const feedbackEmail = document.createElement("p");
            feedbackEmail.textContent = email;

            const feedbackRating = document.createElement("p");
            feedbackRating.textContent = `Rating: ${rating}/5`;

            const feedbackMessage = document.createElement("p");
            feedbackMessage.textContent = message;

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";

            deleteBtn.addEventListener("click", async () => {
               await handleDelete(id, deleteBtn);
            });

            editBtn.addEventListener("click", () => {
                resetEdit();
                nameInput.value = name;
                emailInput.value = email; 
                messageInput.value = message;

                const radio = document.querySelector(`input[name="rating"][value="${rating}"]`);
                radio.checked = true;

                editingId = id;
                submitBtn.textContent = "Update Feedback";
                cancelBtn.hidden = false;
            })

            feedbackCard.append(
                feedbackName,
                feedbackEmail,
                feedbackRating,
                feedbackMessage,
                deleteBtn,
                editBtn
            );

            feedbackList.append(feedbackCard);
        });

}

function resetEdit() {
    form.reset();
    editingId = null;
    submitBtn.textContent = "Submit";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", () => {
   resetEdit();
});

form.addEventListener("submit", (e) => {
    if(editingId === null){
        handlePost(e);
    } else {
        handlePut(e, editingId);
    }
});
handleGet();