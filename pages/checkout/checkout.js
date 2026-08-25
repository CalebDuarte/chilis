// order details

let cart = JSON.parse(localStorage.getItem("chilisCart")) || [];

let details = document.getElementById("details");
let summaryInfo = document.getElementById("summaryInfo");


// Display cart items
if (cart.length === 0) {

    details.innerHTML = `
        <div class="checkout-item">
            <h3>Your cart is empty</h3>
            <p>Go back to the menu to add some food.</p>
        </div>
    `;

} else {

    for (let i = 0; i < cart.length; i++) {

        let item = cart[i];

        let itemTotal = item.price * item.qty;

        details.innerHTML += `
            <div class="checkout-item">

                <h3>${item.name}</h3>

                <p>Quantity: ${item.qty}</p>

                <p>Price: $${itemTotal.toFixed(2)}</p>

            </div>
        `;
    }
}


// order summary

let itemCount = cart.reduce(
    (total, item) => total + item.qty,
    0
);

let subtotal = cart.reduce(
    (total, item) => total + (item.price * item.qty),
    0
);

let tax = subtotal * 0.08;

let total = subtotal + tax;


summaryInfo.innerHTML = `

    <div class="summary-row">
        <h3>Items</h3>
        <span>${itemCount}</span>
    </div>

    <div class="summary-row">
        <h3>Subtotal</h3>
        <span>$${subtotal.toFixed(2)}</span>
    </div>

    <div class="summary-row">
        <h3>Tax</h3>
        <span>$${tax.toFixed(2)}</span>
    </div>

    <div class="summary-row summary-total">
        <h3>Total</h3>
        <span>$${total.toFixed(2)}</span>
    </div>

`;


// edit button

// place order

let orderBtn = document.getElementById("orderBtn");

orderBtn.addEventListener("click", function () {

    let firstName = document.getElementById("fname").value.trim();
    let lastName = document.getElementById("lname").value.trim();
    let number = document.getElementById("number").value.trim();
    let email = document.getElementById("email").value.trim();


    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }


    if (
        firstName === "" ||
        lastName === "" ||
        number === "" ||
        email === ""
    ) {

        alert("Please fill out all contact information.");

        return;
    }


    alert(
        "Thank you, " +
        firstName +
        "! Your order has been placed."
    );

    localStorage.removeItem("chilisCart");
    window.location.href = "../menu/index.html";

});
