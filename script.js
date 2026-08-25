/* =====================================================
   MEDIQUEUE AI
   Smart Hospital Queue Management System
   Frontend-only Hackathon Demo
===================================================== */


/* ================= DATA ================= */

let queue = JSON.parse(localStorage.getItem("mediqueue")) || [

    {
        token: "A-001",
        name: "Rahul Kumar",
        department: "General Medicine",
        status: "Serving",
        priority: false
    },

    {
        token: "A-002",
        name: "Priya Sharma",
        department: "General Medicine",
        status: "Waiting",
        priority: false
    },

    {
        token: "A-003",
        name: "Amit Singh",
        department: "General Medicine",
        status: "Waiting",
        priority: false
    },

    {
        token: "A-004",
        name: "Neha Verma",
        department: "General Medicine",
        status: "Waiting",
        priority: false
    },

    {
        token: "A-005",
        name: "Ravi Gupta",
        department: "General Medicine",
        status: "Waiting",
        priority: false
    },

    {
        token: "A-006",
        name: "Sneha Patel",
        department: "General Medicine",
        status: "Waiting",
        priority: false
    }

];


let completed = Number(
    localStorage.getItem("completed") || 24
);


/* ================= INITIALIZATION ================= */

document.addEventListener("DOMContentLoaded", function () {

    setDate();

    renderQueue();

    setMinimumDate();

    updateDashboard();

});


/* ================= DATE ================= */

function setDate() {

    const dateElement = document.getElementById("queueDate");

    if (!dateElement) return;

    const today = new Date();

    dateElement.innerText =
        today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
}


/* ================= MINIMUM DATE ================= */

function setMinimumDate() {

    const dateInput =
        document.getElementById("appointmentDate");

    if (!dateInput) return;

    const today = new Date();

    const year = today.getFullYear();

    const month =
        String(today.getMonth() + 1).padStart(2, "0");

    const day =
        String(today.getDate()).padStart(2, "0");

    dateInput.min = `${year}-${month}-${day}`;

    dateInput.value =
        `${year}-${month}-${day}`;
}


/* ================= BOOK APPOINTMENT ================= */

const appointmentForm =
    document.getElementById("appointmentForm");


if (appointmentForm) {

    appointmentForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const name =
                document.getElementById("patientName").value.trim();

            const phone =
                document.getElementById("phone").value.trim();

            const department =
                document.getElementById("department").value;

            const doctor =
                document.getElementById("doctor").value;

            const priority =
                document.getElementById("priority").checked;


            if (!name || !phone || !department || !doctor) {

                showToast(
                    "Please fill all required fields."
                );

                return;
            }


            /* Generate token */

            const tokenNumber =
                queue.length + 1;

            const token =
                "A-" +
                String(tokenNumber).padStart(3, "0");


            /* Create patient */

            const patient = {

                token: token,

                name: name,

                department: department,

                doctor: doctor,

                status: "Waiting",

                priority: priority

            };


            /* Priority patient */

            if (priority) {

                const firstWaiting =
                    queue.findIndex(
                        item => item.status === "Waiting"
                    );

                if (firstWaiting >= 0) {

                    queue.splice(
                        firstWaiting,
                        0,
                        patient
                    );

                } else {

                    queue.push(patient);

                }

            } else {

                queue.push(patient);

            }


            saveData();

            renderQueue();

            updateDashboard();


            /* Update token card */

            document.getElementById("newToken")
                .innerText = token;

            document.getElementById("myToken")
                .innerText = token;


            const waiting =
                queue.filter(
                    item => item.status === "Waiting"
                ).length;


            document.getElementById("peopleAhead")
                .innerText =
                Math.max(0, waiting - 1);


            document.getElementById("estimatedTime")
                .innerText =
                Math.max(5, waiting * 8) + " min";


            document.getElementById("myWait")
                .innerText =
                Math.max(5, waiting * 8) + " min";


            document.getElementById("myPosition")
                .innerText =
                getOrdinal(waiting);


            document.getElementById("progressPercent")
                .innerText = "25%";


            document.getElementById("progressBar")
                .style.width = "25%";


            /* Show result */

            document.getElementById("tokenResult")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });


            showToast(
                `Appointment confirmed! Token ${token}`
            );


            /* Reset form */

            appointmentForm.reset();

            setMinimumDate();

        }
    );

}


/* ================= QUEUE RENDER ================= */

function renderQueue() {

    const container =
        document.getElementById("queueItems");

    if (!container) return;


    container.innerHTML = "";


    queue.forEach(function (patient) {

        const item =
            document.createElement("div");

        item.className = "queue-item";


        let statusClass =
            "status-waiting";

        if (patient.status === "Serving") {

            statusClass =
                "status-serving";

        }

        if (patient.status === "Completed") {

            statusClass =
                "status-done";

        }


        item.innerHTML = `

            <div class="token-number">
                ${patient.token}
            </div>

            <div>
                <div class="patient-name">
                    ${escapeHTML(patient.name)}
                    ${patient.priority ? " 🚨" : ""}
                </div>

                <div class="patient-dept">
                    ${escapeHTML(patient.department)}
                </div>
            </div>

            <div>
                <span class="${statusClass}">
                    ${patient.status}
                </span>
            </div>

            <div class="queue-status">
                ${
                    patient.status === "Waiting"
                    ? "Waiting"
                    : patient.status
                }
            </div>

        `;


        container.appendChild(item);

    });


    updateQueueNumbers();

}


/* ================= UPDATE QUEUE ================= */

function updateQueue() {

    const currentIndex =
        queue.findIndex(
            item => item.status === "Serving"
        );


    if (currentIndex === -1) {

        showToast("No active queue.");

        return;

    }


    /* Complete current */

    queue[currentIndex].status =
        "Completed";


    completed++;


    /* Find next patient */

    const nextIndex =
        queue.findIndex(
            item => item.status === "Waiting"
        );


    if (nextIndex !== -1) {

        queue[nextIndex].status =
            "Serving";

        showToast(
            `Now serving ${queue[nextIndex].token}`
        );

    } else {

        showToast(
            "All patients completed."
        );

    }


    saveData();

    renderQueue();

    updateDashboard();

}


/* ================= QUEUE NUMBERS ================= */

function updateQueueNumbers() {

    const current =
        queue.find(
            item => item.status === "Serving"
        );


    const waiting =
        queue.filter(
            item => item.status === "Waiting"
        );


    if (current) {

        document.getElementById(
            "currentToken"
        ).innerText = current.token;

        document.getElementById(
            "heroCurrentToken"
        ).innerText = current.token;

    }


    document.getElementById(
        "waitingCount"
    ).innerText = waiting.length;


    document.getElementById(
        "heroWaiting"
    ).innerText = waiting.length;


    document.getElementById(
        "completedCount"
    ).innerText = completed;


    document.getElementById(
        "dashboardCompleted"
    ).innerText = completed;

}


/* ================= DASHBOARD ================= */

function updateDashboard() {

    const total =
        queue.length + completed;


    const totalElement =
        document.getElementById("totalPatients");


    if (totalElement) {

        totalElement.innerText =
            total;

    }


    const waiting =
        queue.filter(
            item => item.status === "Waiting"
        ).length;


    const avgWait =
        Math.max(5, waiting * 4);


    const averageElement =
        document.getElementById("averageWait");


    if (averageElement) {

        averageElement.innerText =
            avgWait + " min";

    }


    const dashboardWait =
        document.getElementById(
            "dashboardWait"
        );


    if (dashboardWait) {

        dashboardWait.innerText =
            avgWait + "m";

    }


    updateQueueNumbers();

}


/* ================= ORDINAL ================= */

function getOrdinal(number) {

    if (number % 100 >= 11 &&
        number % 100 <= 13) {

        return number + "th";

    }


    switch (number % 10) {

        case 1:
            return number + "st";

        case 2:
            return number + "nd";

        case 3:
            return number + "rd";

        default:
            return number + "th";

    }

}


/* ================= SAVE DATA ================= */

function saveData() {

    localStorage.setItem(
        "mediqueue",
        JSON.stringify(queue)
    );


    localStorage.setItem(
        "completed",
        completed
    );

}


/* ================= NAVIGATION ================= */

function scrollToBooking() {

    document.getElementById(
        "booking"
    ).scrollIntoView({
        behavior: "smooth"
    });

}


function scrollToQueue() {

    document.getElementById(
        "queue"
    ).scrollIntoView({
        behavior: "smooth"
    });

}


/* ================= TOAST ================= */

function showToast(message) {

    const toast =
        document.getElementById("toast");

    const text =
        document.getElementById("toastMessage");


    text.innerText = message;

    toast.classList.add("show");


    setTimeout(function () {

        toast.classList.remove("show");

    }, 3000);

}


/* ================= AI DEMO ================= */

function showAIMessage() {

    showToast(
        "AI recommendation applied successfully!"
    );


    setTimeout(function () {

        alert(
            "MediQueue AI\n\n" +
            "Recommendation Applied\n\n" +
            "Priority patient A-007 has been moved ahead based on priority rules."
        );

    }, 400);

}


/* ================= HTML SECURITY ================= */

function escapeHTML(text) {

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ================= DEMO AUTO UPDATE ================= */

/*
    Every 30 seconds we update the estimated
    waiting time to make the demo feel live.
*/

setInterval(function () {

    const waiting =
        queue.filter(
            item => item.status === "Waiting"
        ).length;


    const wait =
        Math.max(5, waiting * 4);


    const average =
        document.getElementById("averageWait");


    if (average) {

        average.innerText =
            wait + " min";

    }

}, 30000);