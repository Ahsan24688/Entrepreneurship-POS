let shop_select = document.querySelector("#Select-shop");
let active_shop = document.querySelector("#activeshop");
let resetbtn = document.querySelector("#resetBtn");
let showproduct = document.querySelector("#product-grid");

let shopdata = {
    shop1: {
        name: "General Store",
        items: [
            { id: 101, name: "Dairy Milk chocolate", price: 50, stock: 25, status: "Normal" },
            { id: 102, name: "Cooking Oil (1L)", price: 540, stock: 4, status: "Low Stock" },
            { id: 103, name: "Tea Pack (190g)", price: 420, stock: 18, status: "Normal" },
            { id: 104, name: "Biscuit Pack", price: 60, stock: 8, status: "Near Expiry" }
        ]
    },
    shop2: {
        name: "Mobile / Computer Shop",
        items: [
            { id: 201, name: "Fast Charger", price: 1250, stock: 12, status: "Normal" },
            { id: 202, name: "USB Cable", price: 350, stock: 3, status: "Low Stock" },
            { id: 203, name: "Handsfree", price: 480, stock: 15, status: "Normal" },
            { id: 204, name: "Screen Protector", price: 300, stock: 20, status: "Normal" }
        ]
    },
    shop3: {
        name: "Print / Stationary Shop",
        items: [
            { id: 301, name: "A4 Rim Paper", price: 1650, stock: 6, status: "Normal" },
            { id: 302, name: "Ballpoint (Box)", price: 450, stock: 2, status: "Low Stock" },
            { id: 303, name: "Photocopy (10 Pages)", price: 50, stock: 100, status: "Normal" },
            { id: 304, name: "Register (200 Pg)", price: 320, stock: 9, status: "Normal" }
        ]
    },
    shop4: {
        name: "Medical Store",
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

    item.forEach((product) => {
        let productCard = document.createElement("div");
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
        active_shop.textContent = "Active Shop: " + selectedShop.name;
        displayproducts(selectedShop.items);
    }
});

resetbtn.addEventListener("click", function () {
    active_shop.textContent = "No Selected";
    showproduct.innerHTML = '<div class="placeholder-msg">Select a shop above to load items</div>';
});