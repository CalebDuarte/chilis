// checkout.js
// shows what's in the cart, lets you edit it (same idea as the cart
// popup's edit button - qty, remove, and swap out ingredients), and
// calculates subtotal/tax/total.

// pull the cart out of localStorage - same key the rest of the site
// uses, so whatever got added on the menu page shows up here too
let cart = JSON.parse(localStorage.getItem("chilisCart")) || [];

let details = document.getElementById("details");
let editBtn = document.getElementById("editBtn");

// whether "Edit" mode is on right now. when its off, each order line is
// just read-only text (name/qty/price). when its on, the qty +/- button,
// a "Customize" button, and a Remove button show up under every item -
// this is what the #editBtn up top actually toggles
let editMode = false;

// which ONE item's ingredient checklist is open right now (or null if
// none are). same idea as the cart popup - has to live outside of
// renderCheckout() so it survives being redrawn, otherwise checking a
// box would close the box it's inside of
let openEditId = null;

// arizona sales tax - this was 0.08 before, which isnt actually AZ's
// rate. fixed to match what the project actually asks for
const azTax = 0.056;


// ---------------- saving back to localStorage ----------------

function saveCart(){
    localStorage.setItem("chilisCart", JSON.stringify(cart));
}


// ---------------- looking up ingredients ----------------
// menuItems comes from menu-data.js, which has to be linked in the html
// before this file - thats where each item's ingredient list lives,
// the cart itself only stores id/name/price/qty/removedIngredients
function findMenuItem(id){
    for (let i = 0; i < menuItems.length; i++) {
        if (menuItems[i].id === id) {
            return menuItems[i];
        }
    }
    return null; // id didnt match anything
}


// ---------------- cart actions ----------------

function changeQty(id, amount){
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty += amount;
        }
    }
    // if that brought anything down to 0 (or below), it shouldnt be in
    // the cart anymore - filter keeps everything that passes the test,
    // so this keeps every line EXCEPT the ones that hit 0
    cart = cart.filter(item => item.qty > 0);

    saveCart();
    renderCheckout();
}

function removeItem(id){
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCheckout();
}

function toggleIngredient(cartId, ingredientName){
    // this is the actual "edit" part - unchecking an ingredient adds it
    // to that line's removedIngredients list, checking it again takes it
    // back out. exact same logic as the cart popup's version of this
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === cartId) {
            const removedList = cart[i].removedIngredients;
            const spot = removedList.indexOf(ingredientName);

            if (spot === -1) {
                removedList.push(ingredientName); // wasnt removed yet, remove it now
            } else {
                removedList.splice(spot, 1); // was already removed, put it back
            }
        }
    }

    saveCart();
    renderCheckout();
}

function toggleEditBox(cartId){
    // clicking "Customize" on the same item twice closes it back up
    openEditId = (openEditId === cartId) ? null : cartId;
    renderCheckout();
}

function toggleEditMode(){
    editMode = !editMode;
    editBtn.textContent = editMode ? "Done" : "Edit";

    // if theyre turning edit mode OFF, also close whatever ingredient
    // box was left open - otherwise it could still be showing next time
    // they turn edit mode back on, which would look like a glitch
    if (!editMode) {
        openEditId = null;
    }

    renderCheckout();
}


// ---------------- building the ingredient checklist for one item ----------------

function buildEditBoxHtml(cartItem){
    const menuItem = findMenuItem(cartItem.id);

    // a lot of items in menu-data.js dont have an ingredients list filled
    // in yet, so this just says so instead of showing an empty box
    if (!menuItem || !menuItem.ingredients || menuItem.ingredients.length === 0) {
        return `<p class="edit-note">Nothing to customize on this one.</p>`;
    }

    let html = `<p class="edit-note">Uncheck anything you want left off:</p>`;

    for (let i = 0; i < menuItem.ingredients.length; i++) {
        const ingredient = menuItem.ingredients[i];
        const isRemoved = cartItem.removedIngredients.indexOf(ingredient) !== -1;

        html += `
            <label class="edit-check">
                <input type="checkbox" onchange="toggleIngredient('${cartItem.id}', '${ingredient}')" ${isRemoved ? "" : "checked"}>
                ${ingredient}
            </label>`;
    }

    return html;
}


// ---------------- main render ----------------

function renderCheckout(){
    details.innerHTML = "";

    if (cart.length === 0) {
        details.innerHTML = `<p>Your cart is empty.</p>`;
        renderSummary();
        return;
    }

    for (let i = 0; i < cart.length; i++) {
        const item = cart[i];
        const itemTotal = item.price * item.qty;

        // shows "No bacon, No cheese" under the item if anything got
        // unchecked in the edit box
        let removedText = "";
        if (item.removedIngredients && item.removedIngredients.length > 0) {
            removedText = `<p class="removed-text">No ${item.removedIngredients.join(", ")}</p>`;
        }

        // the qty/customize/remove buttons only show up once Edit mode
        // is turned on - keeps the page clean/read-only until you
        // actually want to change something
        let editControls = "";
        if (editMode) {
            editControls = `
                <div class="checkout-item-controls">
                    <button type="button" class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
                    <span>${item.qty}</span>
                    <button type="button" class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                    <button type="button" class="customize-btn" onclick="toggleEditBox('${item.id}')">Customize</button>
                    <button type="button" class="remove-btn" onclick="removeItem('${item.id}')">Remove</button>
                </div>`;
        }

        // only the ONE item matching openEditId actually shows its
        // ingredient checklist, everything else stays closed
        let editBoxHtml = "";
        if (openEditId === item.id) {
            editBoxHtml = `<div class="edit-box">${buildEditBoxHtml(item)}</div>`;
        }

        details.innerHTML += `
            <div class="checkout-item">
                <h3>${item.name}</h3>
                <p>Quantity: ${item.qty}</p>
                <p>Price: $${itemTotal.toFixed(2)}</p>
                ${removedText}
                ${editControls}
                ${editBoxHtml}
            </div>`;
    }

    renderSummary();
}


// ---------------- order summary (subtotal / tax / total) ----------------

function renderSummary(){
    const summaryInfo = document.getElementById("summaryInfo");

    const itemCount = cart.reduce((total, item) => total + item.qty, 0);
    const subtotal = cart.reduce((total, item) => total + (item.price * item.qty), 0);
    const tax = subtotal * azTax;
    const total = subtotal + tax;

    summaryInfo.innerHTML = `
        <div class="summary-row">
            <h3>#Items:</h3>
            <span>${itemCount}</span>
        </div>

        <div class="summary-row">
            <h3>Subtotal:</h3>
            <span>$${subtotal.toFixed(2)}</span>
        </div>

        <div class="summary-row">
            <h3>Tax:</h3>
            <span>$${tax.toFixed(2)}</span>
        </div>

        <div class="summary-row summary-total">
            <h3>Total:</h3>
            <span>$${total.toFixed(2)}</span>
        </div>`;
}


// ---------------- startup ----------------

editBtn.addEventListener("click", toggleEditMode);
renderCheckout();