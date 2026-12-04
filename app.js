let shop_select = document.querySelector("#Select-shop");
let active_shop = document.querySelector("#activeshop");
let resetbtn = document.querySelector("#resetBtn");
let showproduct = document.querySelector("#product-grid");
let listproducts = document.querySelector("#productlist");
let listdiscount = document.querySelector("#discount");
let netpay = document.querySelector("#netTotalDisplay");
let total_sales_el = document.querySelector("#totalSales");
let cash_collection_el = document.querySelector("#cashCollection");
let pending_udhar_el = document.querySelector("#pendingUdhar");
let stock_alerts_el = document.querySelector("#stockAlerts");
let payment_type_el = document.querySelector("#payment-type");
let generate_bill_btn = document.querySelector("#generateBill");
let itemsearch = document.querySelector("#searchitem");

let cart = [];
let currentShopKey = null;

let totalSales = 0;
let cashCollection = 0;
let pendingUdhar = 0;

let shopdata = {
    shop1: {
        name: "M-Alam Super Store",
        address: "M-Alam Super Store Sherpao, Landhi, Karachi",
        items: [
            { id: 101, name: "Dairy Milk chocolate", price: 50, stock: 25, status: "Normal" },
            { id: 102, name: "Cooking Oil (1L)", price: 540, stock: 4, status: "Low Stock" },
            { id: 103, name: "Tea Pack (190g)", price: 420, stock: 18, status: "Normal" },
            { id: 104, name: "Biscuit Pack", price: 60, stock: 8, status: "Near Expiry" }
        ]
    },
    shop2: {
        name: "Gift & Stationery Shop",
        address: "F-2 Labour Colony Landhi, Karachi",
        items: [
            { id: 201, name: "Gift Wrapping Box", price: 250, stock: 12, status: "Normal" },
            { id: 202, name: "Gel Pen Pack (6 pcs)", price: 180, stock: 3, status: "Low Stock" },
            { id: 203, name: "Spiral Notebook", price: 320, stock: 15, status: "Normal" },
            { id: 204, name: "Greeting Card", price: 120, stock: 8, status: "Near Expiry" }
        ]
    },
    shop3: {
        name: "Print / Stationary Shop",
        address: "AL-Fareed Copy Shop Water Pump Federal B Area, Karachi",
        items: [
            { id: 301, name: "A4 Rim Paper", price: 1650, stock: 6, status: "Normal" },
            { id: 302, name: "Ballpoint (Box)", price: 450, stock: 2, status: "Low Stock" },
            { id: 303, name: "Photocopy (10 Pages)", price: 50, stock: 100, status: "Normal" },
            { id: 304, name: "Register (200 Pg)", price: 320, stock: 9, status: "Normal" }
        ]
    },
    shop4: {
        name: "Medical Store",
        address: "Gulistan-e-Rafi Malir, Karachi",
        items: [
            { id: 401, name: "Humulin (Regular) Insulin", price: 900, stock: 30, status: "Normal" },
            { id: 402, name: "Humulin N Insulin", price: 900, stock: 5, status: "Near Expiry" },
            { id: 403, name: "Vitamin C Tab", price: 260, stock: 3, status: "Low Stock" },
            { id: 404, name: "Bandage Roll", price: 90, stock: 14, status: "Normal" }
        ]
    }
};

function displayproducts(item) {
    showproduct.innerHTML = "";

    if (item.length === 0) {
        showproduct.innerHTML = '<div class="placeholder-msg">No matching item found</div>';
        return;
    }

    item.forEach((product) => {
        let productCard = document.createElement("div");
        productCard.className = "product-card";
        productCard.dataset.id = product.id;
        productCard.dataset.name = product.name;
        productCard.dataset.price = product.price;

        productCard.style.border = "1px solid #cbd5e1";
        productCard.style.borderRadius = "10px";
        productCard.style.padding = "10px";
        productCard.style.backgroundColor = "#f8fafc";
        productCard.style.cursor = "pointer";

        productCard.innerHTML = `
            <h4 style="margin-bottom: 6px; font-size: 15px;">${product.name}</h4>
            <p style="font-weight: bold; color: #1d4ed8; margin-bottom: 6px;">Rs. ${product.price}</p>
            <small style="color: #475569;">Stock: ${product.stock} | ${product.status}</small>
        `;

        showproduct.appendChild(productCard);
    });
}

shop_select.addEventListener("click", (event) => {
    let clickbtn = event.target.closest("button");
    if (!clickbtn) return;

    let shopkey = clickbtn.value;
    let selectedShop = shopdata[shopkey];

    if (selectedShop) {
        currentShopKey = shopkey;
        itemsearch.value = "";
        active_shop.innerHTML = `<strong>Active Shop:</strong> ${selectedShop.name} <br> <strong>Address:</strong> <span>${selectedShop.address}</span>`;
        displayproducts(selectedShop.items);

        let alerts = selectedShop.items.filter(
            (item) => item.status === "Low Stock" || item.status === "Near Expiry" || item.stock <= 5
        ).length;
        stock_alerts_el.textContent = alerts;
    }
});

resetbtn.addEventListener("click", function () {
    currentShopKey = null;
    itemsearch.value = "";
    active_shop.textContent = "No Selected";
    showproduct.innerHTML = '<div class="placeholder-msg">Select a shop above to load items</div>';
    listdiscount.value = 0;
    total_sales_el.textContent = "Rs. 0";
    cash_collection_el.textContent = "Rs. 0";
    pending_udhar_el.textContent = "Rs. 0";
    stock_alerts_el.textContent = "0";
    payment_type_el.value = "cash";
    totalSales = 0;
    cashCollection = 0;
    pendingUdhar = 0;
    cart = [];
    cartdisplay();
});

function netpaycalculation() {
    let subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);

    let discount = Number(listdiscount.value) || 0;
    if (discount < 0) discount = 0;

    let nettotal = Math.max(0, subtotal - discount);
    netpay.textContent = "Rs. " + nettotal;
}

function cartdisplay() {
    listproducts.innerHTML = "";

    if (cart.length === 0) {
        listproducts.innerHTML = '<div class="selected-items">Click an item from left to start billing</div>';
        netpaycalculation();
        return;
    }

    cart.forEach((item, index) => {
        let row = document.createElement("div");
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.padding = "8px";
        row.style.borderBottom = "1px solid #e2e8f0";
        row.style.gap = "8px";

        row.innerHTML = `
            <div>
                <strong style="font-size: 14px;">${item.name}</strong><br>
                <small style="color: #475569;">Rs. ${item.price} x ${item.qty} = Rs. ${item.price * item.qty}</small>
            </div>
            <div style="display: flex; gap: 6px; align-items: center;">
                <button type="button" class="qty-minus" data-index="${index}" style="padding: 2px 8px; cursor: pointer;">-</button>
                <span>${item.qty}</span>
                <button type="button" class="qty-plus" data-index="${index}" style="padding: 2px 8px; cursor: pointer;">+</button>
            </div>
        `;
        listproducts.appendChild(row);
    });

    netpaycalculation();
}

showproduct.addEventListener("click", (event) => {
    let card = event.target.closest(".product-card");
    if (!card) return;

    let id = Number(card.dataset.id);
    let name = card.dataset.name;
    let price = Number(card.dataset.price);

    let existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }

    cartdisplay();
});

listproducts.addEventListener("click", (event) => {
    let index = event.target.dataset.index;
    if (index === undefined) return;
    index = Number(index);

    if (event.target.classList.contains("qty-plus")) {
        cart[index].qty += 1;
    } else if (event.target.classList.contains("qty-minus")) {
        cart[index].qty -= 1;
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
    }

    cartdisplay();
});

listdiscount.addEventListener("input", netpaycalculation);

generate_bill_btn.addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Pehle left side se koi item cart mein add karein!");
        return;
    }

    let subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    let discount = Math.max(0, Number(listdiscount.value) || 0);
    let netAmount = Math.max(0, subtotal - discount);

    totalSales += netAmount;

    if (payment_type_el.value === "cash") {
        cashCollection += netAmount;
    } else {
        pendingUdhar += netAmount;
    }

    total_sales_el.textContent = "Rs. " + totalSales;
    cash_collection_el.textContent = "Rs. " + cashCollection;
    pending_udhar_el.textContent = "Rs. " + pendingUdhar;

    alert("Bill generate ho gaya! Net Payable: Rs. " + netAmount);

    cart = [];
    listdiscount.value = 0;
    cartdisplay();
});

itemsearch.addEventListener("input", function () {
    if (!currentShopKey) return;

    let query = itemsearch.value.trim().toLowerCase();
    let allItems = shopdata[currentShopKey].items;

    let filtered = allItems.filter((item) =>
        item.name.toLowerCase().includes(query)
    );

    displayproducts(filtered);
});