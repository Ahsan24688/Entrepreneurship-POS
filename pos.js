let header_logout_btn = document.querySelector("#headerLogoutBtn");
let shop_dropdown = document.querySelector("#shopDropdown");
let add_shop_btn = document.querySelector("#addShopBtn");
let logged_in_user_el = document.querySelector("#loggedInUser");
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
let tab_buttons = document.querySelectorAll(".tab-button");
let stock_section = document.querySelector("#stock");
let expiry_section = document.querySelector("#expiry");
let custom_item_form = document.querySelector("#custom-item");
let inventory_tbody = document.querySelector("#inventoryTableBody");
let customer_select = document.querySelector("#selectcustomer");
let khata_tbody = document.querySelector("#khataTableBody");
let mobile_toggle_btns = document.querySelectorAll(".mobile-toggle-btn");
let counter_el = document.querySelector("#counter");

let cart = [];
let currentShopKey = null;

let totalSales = 0;
let cashCollection = 0;
let pendingUdhar = 0;

// Empty array: customers and credit balances are created dynamically during billing
let customers = [];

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

function setLoggedInUser(userName, userEmail = "") {
    if (!logged_in_user_el) return;
    if (!userName) {
        logged_in_user_el.textContent = "Operator: Guest";
        return;
    }

    let emailHtml = userEmail
        ? `<span class="user-email-sub">${userEmail}</span>`
        : "";
    logged_in_user_el.innerHTML = `User: ${userName}${emailHtml}`;
}

if (header_logout_btn) {
    header_logout_btn.addEventListener("click", function () {
        localStorage.removeItem("posOperatorName");
        localStorage.removeItem("posOperatorEmail");
        setLoggedInUser(null);
        window.location.href = "index.html";
    });
}

function populateShopDropdown(selectedKey = "") {
    if (!shop_dropdown) return;
    shop_dropdown.innerHTML = '<option value="">-- Select Shop --</option>';
    Object.keys(shopdata).forEach((key) => {
        let opt = document.createElement("option");
        opt.value = key;
        opt.textContent = shopdata[key].name;
        if (key === selectedKey) {
            opt.selected = true;
        }
        shop_dropdown.appendChild(opt);
    });
}

function selectShopByKey(shopkey) {
    let selectedShop = shopdata[shopkey];

    if (!selectedShop) {
        currentShopKey = null;
        if (itemsearch) itemsearch.value = "";
        if (inventory_tbody) inventory_tbody.innerHTML = "";
        if (stock_alerts_el) stock_alerts_el.textContent = "0";
        if (active_shop) active_shop.textContent = "No Selected";
        if (showproduct) showproduct.innerHTML = '<div class="placeholder-msg">Select a shop above to load items</div>';
        return;
    }

    currentShopKey = shopkey;
    if (itemsearch) itemsearch.value = "";
    if (active_shop) {
        active_shop.innerHTML = `<strong>Active Shop:</strong> ${selectedShop.name} <br> <strong>Address:</strong> <span>${selectedShop.address}</span>`;
    }
    displayproducts(selectedShop.items);
    renderInventoryTable();
}

function populateCustomerSelect(selectedId = "") {
    if (!customer_select) return;
    customer_select.innerHTML = '<option value="">Walk-in Customer</option>';
    customers.forEach((cust) => {
        let opt = document.createElement("option");
        opt.value = cust.id;
        opt.textContent = cust.name;
        if (cust.id === selectedId) {
            opt.selected = true;
        }
        customer_select.appendChild(opt);
    });
}

function renderKhataTable() {
    if (!khata_tbody) return;
    khata_tbody.innerHTML = "";

    if (customers.length === 0) {
        khata_tbody.innerHTML = '<tr><td colspan="4">No credit ledger entries yet</td></tr>';
        return;
    }

    customers.forEach((cust, index) => {
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${cust.name}</td>
            <td>${cust.phone}</td>
            <td>Rs. ${cust.udhar}</td>
            <td>
                <button type="button" class="clear-udhar-btn" data-index="${index}" style="padding: 4px 8px; cursor: pointer;">Clear / Paid</button>
            </td>
        `;
        khata_tbody.appendChild(row);
    });
}

function displayproducts(item) {
    if (!showproduct) return;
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

function renderInventoryTable() {
    if (!inventory_tbody) return;
    inventory_tbody.innerHTML = "";
    if (!currentShopKey) return;

    let items = shopdata[currentShopKey].items;
    items.forEach((item, index) => {
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.name}</td>
            <td>Rs. ${item.price}</td>
            <td>${item.stock}</td>
            <td>${item.status}</td>
            <td>
                <button type="button" class="restock-btn" data-index="${index}" style="padding: 4px 8px; cursor: pointer;">+5 Stock</button>
            </td>
        `;
        inventory_tbody.appendChild(row);
    });

    let alerts = items.filter(
        (i) => i.status === "Low Stock" || i.status === "Near Expiry" || i.stock <= 5
    ).length;
    if (stock_alerts_el) stock_alerts_el.textContent = alerts;
}

function deductCartStock() {
    if (!currentShopKey) return;

    let items = shopdata[currentShopKey].items;
    cart.forEach((cartItem) => {
        let shopItem = items.find((i) => i.id === cartItem.id);
        if (shopItem) {
            shopItem.stock = Math.max(0, shopItem.stock - cartItem.qty);
            if (shopItem.stock === 0) {
                shopItem.status = "Out of Stock";
            } else if (shopItem.stock <= 5 && shopItem.status === "Normal") {
                shopItem.status = "Low Stock";
            }
        }
    });

    displayproducts(items);
    renderInventoryTable();
}

if (shop_dropdown) {
    shop_dropdown.addEventListener("change", (event) => {
        selectShopByKey(event.target.value);
    });
}

if (add_shop_btn) {
    add_shop_btn.addEventListener("click", () => {
        let name = prompt("Enter new shop name:");
        if (!name || !name.trim()) return;

        let address = prompt("Enter shop address:") || "Karachi";
        let nextNum = Object.keys(shopdata).length + 1;
        let newKey = "shop" + nextNum;

        shopdata[newKey] = {
            name: name.trim(),
            address: address.trim(),
            items: []
        };

        populateShopDropdown(newKey);
        selectShopByKey(newKey);
    });
}

if (resetbtn) {
    resetbtn.addEventListener("click", function () {
        currentShopKey = null;
        populateShopDropdown("");
        if (itemsearch) itemsearch.value = "";
        if (inventory_tbody) inventory_tbody.innerHTML = "";
        if (active_shop) active_shop.textContent = "No Selected";
        if (showproduct) showproduct.innerHTML = '<div class="placeholder-msg">Select a shop above to load items</div>';
        if (listdiscount) listdiscount.value = 0;
        if (total_sales_el) total_sales_el.textContent = "Rs. 0";
        if (cash_collection_el) cash_collection_el.textContent = "Rs. 0";
        if (pending_udhar_el) pending_udhar_el.textContent = "Rs. 0";
        if (stock_alerts_el) stock_alerts_el.textContent = "0";
        if (payment_type_el) payment_type_el.value = "cash";
        totalSales = 0;
        cashCollection = 0;
        pendingUdhar = 0;
        customers = [];
        populateCustomerSelect();
        renderKhataTable();
        cart = [];
        cartdisplay();
    });
}

function netpaycalculation() {
    if (!netpay) return;
    let subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);

    let discount = listdiscount ? Number(listdiscount.value) || 0 : 0;
    if (discount < 0) discount = 0;

    let nettotal = Math.max(0, subtotal - discount);
    netpay.textContent = "Rs. " + nettotal;
}

function cartdisplay() {
    if (!listproducts) return;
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

if (showproduct) {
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
}

if (listproducts) {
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
}

if (listdiscount) {
    listdiscount.addEventListener("input", netpaycalculation);
}

if (generate_bill_btn) {
    generate_bill_btn.addEventListener("click", function () {
        if (cart.length === 0) {
            alert("Please add at least one item to the cart first.");
            return;
        }

        let subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
        let discount = listdiscount ? Math.max(0, Number(listdiscount.value) || 0) : 0;
        let netAmount = Math.max(0, subtotal - discount);

        if (payment_type_el && payment_type_el.value === "udhar") {
            let selectedCustId = customer_select ? customer_select.value : "";
            let custObj = customers.find((c) => c.id === selectedCustId);

            if (!custObj) {
                let custName = prompt("Enter customer name for Udhar Khata:");
                if (!custName || !custName.trim()) {
                    alert("Customer name is required for Udhar Khata.");
                    return;
                }
                let custPhone = prompt("Enter phone or note (optional):") || "Walk-in Khata";

                custObj = {
                    id: "cust_" + Date.now(),
                    name: custName.trim(),
                    phone: custPhone.trim(),
                    udhar: 0
                };
                customers.push(custObj);
                populateCustomerSelect(custObj.id);
            }

            custObj.udhar += netAmount;
            pendingUdhar += netAmount;
            renderKhataTable();
        } else {
            cashCollection += netAmount;
        }

        totalSales += netAmount;

        if (total_sales_el) total_sales_el.textContent = "Rs. " + totalSales;
        if (cash_collection_el) cash_collection_el.textContent = "Rs. " + cashCollection;
        if (pending_udhar_el) pending_udhar_el.textContent = "Rs. " + pendingUdhar;

        deductCartStock();

        alert("Bill generated! Net Payable: Rs. " + netAmount);

        cart = [];
        if (listdiscount) listdiscount.value = 0;
        cartdisplay();
    });
}

if (itemsearch) {
    itemsearch.addEventListener("input", function () {
        if (!currentShopKey) return;

        let query = itemsearch.value.trim().toLowerCase();
        let allItems = shopdata[currentShopKey].items;

        let filtered = allItems.filter((item) =>
            item.name.toLowerCase().includes(query)
        );

        displayproducts(filtered);
    });
}

tab_buttons.forEach((btn) => {
    btn.addEventListener("click", function () {
        tab_buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        if (btn.dataset.tab === "stock") {
            if (stock_section) stock_section.style.display = "block";
            if (expiry_section) expiry_section.style.display = "none";
        } else {
            if (stock_section) stock_section.style.display = "none";
            if (expiry_section) expiry_section.style.display = "block";
        }
    });
});

if (inventory_tbody) {
    inventory_tbody.addEventListener("click", function (event) {
        let btn = event.target.closest(".restock-btn");
        if (!btn || !currentShopKey) return;

        let index = Number(btn.dataset.index);
        let item = shopdata[currentShopKey].items[index];
        item.stock += 5;
        if (item.stock > 5 && (item.status === "Low Stock" || item.status === "Out of Stock")) {
            item.status = "Normal";
        }

        displayproducts(shopdata[currentShopKey].items);
        renderInventoryTable();
    });
}

if (custom_item_form) {
    custom_item_form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!currentShopKey) {
            alert("Please select a shop above first.");
            return;
        }

        let name = document.querySelector("#newItemName").value.trim();
        let price = Number(document.querySelector("#newItemPrice").value);
        let stock = Number(document.querySelector("#newItemStock").value);
        let status = document.querySelector("#newItemExpiry").value;

        if (stock <= 5 && status === "Normal") {
            status = "Low Stock";
        }

        shopdata[currentShopKey].items.push({
            id: Date.now(),
            name,
            price,
            stock,
            status
        });

        custom_item_form.reset();
        displayproducts(shopdata[currentShopKey].items);
        renderInventoryTable();
    });
}

if (khata_tbody) {
    khata_tbody.addEventListener("click", function (event) {
        let btn = event.target.closest(".clear-udhar-btn");
        if (!btn) return;

        let index = Number(btn.dataset.index);
        let cust = customers[index];
        if (!cust || cust.udhar <= 0) return;

        pendingUdhar = Math.max(0, pendingUdhar - cust.udhar);
        if (pending_udhar_el) pending_udhar_el.textContent = "Rs. " + pendingUdhar;
        cust.udhar = 0;

        renderKhataTable();
    });
}

function applyMobileView(viewMode) {
    if (!counter_el) return;
    counter_el.classList.remove("mobile-hide-items", "mobile-hide-bill");

    if (viewMode === "items") {
        counter_el.classList.add("mobile-hide-bill");
    } else if (viewMode === "bill") {
        counter_el.classList.add("mobile-hide-items");
    }
}

mobile_toggle_btns.forEach((btn) => {
    btn.addEventListener("click", function () {
        mobile_toggle_btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyMobileView(btn.dataset.view);
    });
});

function syncMobileDefaultView() {
    if (window.innerWidth <= 850) {
        let activeBtn = document.querySelector(".mobile-toggle-btn.active");
        applyMobileView(activeBtn ? activeBtn.dataset.view : "items");
    } else if (counter_el) {
        counter_el.classList.remove("mobile-hide-items", "mobile-hide-bill");
    }
}

window.addEventListener("resize", syncMobileDefaultView);

populateShopDropdown();
populateCustomerSelect();
renderKhataTable();
syncMobileDefaultView();

let savedOperator = localStorage.getItem("posOperatorName");
let savedEmail = localStorage.getItem("posOperatorEmail") || "";
if (savedOperator) {
    setLoggedInUser(savedOperator, savedEmail);
}