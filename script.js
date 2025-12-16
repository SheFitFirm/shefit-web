// Load existing reservations or initialize
let myClasses = JSON.parse(localStorage.getItem("classes")) || [];

// Open booking popup
function openBookingForm(lesson){
    const form = document.getElementById("bookingForm");
    if(!form) return;
    form.style.display = "block";
    document.getElementById("selectedLesson").textContent = "Rezervace lekce: " + lesson;
    form.dataset.lesson = lesson;
}

// Close booking popup
function closeBookingForm(){
    const form = document.getElementById("bookingForm");
    if(!form) return;
    form.style.display = "none";
    document.getElementById("date").value = "";
    document.getElementById("time").value = "";
}

// Submit booking
function submitBooking(){
    const lesson = document.getElementById("bookingForm").dataset.lesson;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;

    if(!date || !time){
        alert("Prosím vyplňte datum a čas.");
        return;
    }

    const selectedDateTime = new Date(`${date}T${time}`);

    // Minimum date: tomorrow
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);

    // Maximum date: 1 year from now
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 1);

    if(selectedDateTime < minDate){
        alert("Rezervace musí být minimálně 1 den dopředu.");
        return;
    }

    if(selectedDateTime > maxDate){
        alert("Rezervace může být maximálně 1 rok dopředu.");
        return;
    }

    // Save booking
    myClasses.push(`${lesson} – ${date} ${time}`);
    localStorage.setItem("classes", JSON.stringify(myClasses));
    alert("Lekce byla rezervována!");
    closeBookingForm();
    render();
}

// Render reservations
function render(){
    const list = document.getElementById("myClasses");
    if(!list) return;
    list.innerHTML = "";

    if(myClasses.length === 0){
        let li = document.createElement("li");
        li.className = "empty-reservation";
        li.innerHTML = `
            Zatím žádné rezervace<br>
            <a href="schedule.html">Rezervujte zde</a>
        `;
        list.appendChild(li);
        return;
    }

    myClasses.forEach((c, index) => {
        let li = document.createElement("li");

        // LEFT SIDE – text
        let text = document.createElement("div");
        text.className = "reservation-text";
        text.textContent = c;

        // RIGHT SIDE – button
        let removeBtn = document.createElement("button");
        removeBtn.className = "remove-class-btn";
        removeBtn.textContent = "Zrušit";
        removeBtn.onclick = () => removeSingle(index);

        li.appendChild(text);
        li.appendChild(removeBtn);
        list.appendChild(li);
    });
}

// Remove single reservation
function removeSingle(index){
    if(!confirm("Opravdu chcete zrušit tuto lekci?")) return;
    myClasses.splice(index, 1);
    localStorage.setItem("classes", JSON.stringify(myClasses));
    render();
}

// Clear all reservations
function clearReservations(){
    if(!confirm("Opravdu chcete vymazat všechny rezervace?")) return;
    myClasses = [];
    localStorage.setItem("classes", JSON.stringify(myClasses));
    render();
}

// Initial render
render();
