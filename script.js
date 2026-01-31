/**********************************************************
 * STORAGE & STATE
 **********************************************************/
const STORAGE_KEY_SELL = 'tallyAppSell';
const STORAGE_KEY_BUY = 'tallyAppBuy';

const saveData = (type, data) => {
  const key = type === 'sell' ? STORAGE_KEY_SELL : STORAGE_KEY_BUY;
  localStorage.setItem(key, JSON.stringify(data));
};

const loadData = (type) => {
  const key = type === 'sell' ? STORAGE_KEY_SELL : STORAGE_KEY_BUY;
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return getDefaultData(type);
    }
  }
  return getDefaultData(type);
};

const getDefaultData = (type) => {
  if (type === 'sell') {
    return [
      {
        id: Date.now(),
        name: "Ali",
        phone: "9876543210",
        details: "Address: Udaipur\nNotes: Regular customer",
        events: [
          { id: Date.now() + 1, type: "receive", label: "Received", payMethod: "Cash", date: "2026-01-12", amount: 500, desc: "Cash payment" },
          { id: Date.now() + 2, type: "sell", label: "Sold", payMethod: "Online", date: "2026-01-15", amount: 300, desc: "Groceries" }
        ]
      },
      { id: Date.now() + 3, name: "Husain", phone: "9123456789", details: "", events: [] }
    ];
  } else {
    return [
      {
        id: Date.now() + 100,
        name: "Rajasthan Traders",
        phone: "9876543210",
        details: "Address: Jodhpur, Rajasthan\nNotes: Main supplier for electronics",
        events: [
          { id: Date.now() + 101, type: "bought", label: "Bought", payMethod: "Cash", date: "2026-01-12", amount: 15000, desc: "Electronic components bulk order" },
          { id: Date.now() + 102, type: "paid", label: "Paid", payMethod: "Online", date: "2026-01-15", amount: 8000, desc: "Payment for previous order" }
        ]
      },
      { id: Date.now() + 103, name: "Gujarat Wholesale", phone: "9123456789", details: "Address: Ahmedabad, Gujarat\nNotes: Textile supplier", events: [] }
    ];
  }
};

let currentTab = 'sell';
let sellData = loadData('sell');
let buyData = loadData('buy');

const getData = () => currentTab === 'sell' ? sellData : buyData;
const setData = (data) => {
  if (currentTab === 'sell') sellData = data;
  else buyData = data;
  saveData(currentTab, data);
};

/**********************************************************
 * HELPERS
 **********************************************************/
const calcBalance = (events) => events.reduce((sum, e) => {
  return e.type === "receive" || e.type === "bought" ? sum + e.amount : sum - e.amount;
}, 0);

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getFullYear()}`;
};

const updatePlaceholders = () => {
  document.getElementById('searchInput').placeholder = currentTab === 'sell' ? "Search customers..." : "Search companies...";
};

/**********************************************************
 * RENDER
 **********************************************************/
const renderUsers = (list) => {
  const userList = document.getElementById('userList');
  userList.innerHTML = "";

  if (list.length === 0) {
    const emptyText = currentTab === 'sell' ? 'customers' : 'companies';
    userList.innerHTML = `
      <div class="empty-state">
        <p>No ${emptyText} found</p>
        <small>Add a ${currentTab === 'sell' ? 'customer' : 'company'} to get started</small>
      </div>`;
    return;
  }

  list.forEach((user, userIdx) => {
    const balance = calcBalance(user.events);
    const sortedEvents = [...user.events].sort((a, b) => new Date(b.date) - new Date(a.date));

    const li = document.createElement("li");
    li.className = "user";

    li.innerHTML = `
      <div class="user-head">
        <div>
          <h2>${user.name}</h2>
          <p>📞 ${user.phone}</p>
        </div>
        <div class="user-head-right">
          <span class="user-balance" style="color:${balance >= 0 ? "#27ae60" : "#e74c3c"}">
            ${balance >= 0 ? "+" : "-"}₹${Math.abs(balance)}
          </span>
          <div class="user-actions">
            <button class="btn-icon btn-pdf" data-user="${userIdx}" title="Download PDF">📄</button>
            <button class="btn-icon btn-edit btn-edit-user" data-user="${userIdx}" title="Edit">✏️</button>
            <button class="btn-icon btn-delete btn-delete-user" data-user="${userIdx}" title="Delete">🗑️</button>
          </div>
          <span class="user-arrow">▼</span>
        </div>
      </div>
      <div class="user-content">
        <div class="user-content-inner">
          ${user.details ? `
          <div class="user-details">
            <div class="user-details-head">
              <span class="user-details-title">Details</span>
              <span class="details-arrow">▼</span>
            </div>
            <div class="user-details-body">
              <textarea class="user-detail-input" data-user="${userIdx}">${user.details}</textarea>
            </div>
          </div>` : ""}
          ${sortedEvents.map((event, eventIdx) => `
          <div class="event ${event.type}">
            <div class="event-head">
              <div class="event-left">
                <span class="event-type">${event.label}</span>
                <small class="event-date">${formatDate(event.date)}</small>
              </div>
              <div class="event-center">
                <span class="event-pay">${event.payMethod}</span>
                <span class="event-arrow">▼</span>
              </div>
              <div class="event-right">
                <div class="event-amount-wrapper">
                  <span class="event-amount">₹${event.amount}</span>
                </div>
              </div>
            </div>
            <div class="event-desc">
              <div class="event-desc-inner">
                <textarea class="event-desc-text" data-user="${userIdx}" data-event="${eventIdx}">${event.desc || ''}</textarea>
              </div>
            </div>
            <div class="event-actions">
              <div class="event-actions-inner">
                <div class="event-actions-content">
                  <button class="btn-event-delete" data-user="${userIdx}" data-event="${eventIdx}">🗑️ Delete</button>
                </div>
              </div>
            </div>
          </div>`).join("")}
          <button class="add-event-btn" data-user="${userIdx}">+ Add Transaction</button>
        </div>
      </div>`;

    userList.appendChild(li);
  });

  attachHandlers();
};

/**********************************************************
 * HANDLERS
 **********************************************************/
const attachHandlers = () => {
  document.querySelectorAll(".user-head").forEach(h => {
    h.onclick = (e) => {
      if (e.target.closest('.btn-icon')) return;
      
      const userEl = h.parentElement;
      const wasActive = userEl.classList.contains("active");
      
      document.querySelectorAll(".user.active").forEach(u => {
        if (u !== userEl) u.classList.remove("active");
      });
      
      userEl.classList.toggle("active");
    };
  });
  
  document.querySelectorAll(".user-details-head").forEach(h =>
    h.onclick = () => h.parentElement.classList.toggle("open")
  );
  
  document.querySelectorAll(".event-head").forEach(h =>
    h.onclick = () => h.parentElement.classList.toggle("open")
  );
  
  document.querySelectorAll(".add-event-btn").forEach(btn =>
    btn.onclick = () => openEventModal(btn.dataset.user)
  );
  
  document.querySelectorAll(".btn-pdf").forEach(btn =>
    btn.onclick = (e) => { e.stopPropagation(); generatePDF(btn.dataset.user); }
  );
  
  document.querySelectorAll(".btn-edit-user").forEach(btn =>
    btn.onclick = (e) => { e.stopPropagation(); openEditUserModal(btn.dataset.user); }
  );
  
  document.querySelectorAll(".btn-delete-user").forEach(btn =>
    btn.onclick = (e) => {
      e.stopPropagation();
      const users = getData();
      confirmDelete(
        `Delete ${currentTab === 'sell' ? 'Customer' : 'Company'}`,
        `Delete ${users[btn.dataset.user].name}? All transactions will be removed.`,
        () => { users.splice(btn.dataset.user, 1); setData(users); renderUsers(users); }
      );
    }
  );
  
  document.querySelectorAll(".btn-event-delete").forEach(btn =>
    btn.onclick = (e) => {
      e.stopPropagation();
      confirmDelete('Delete Transaction', 'Delete this transaction?', () => {
        const users = getData();
        users[btn.dataset.user].events.splice(btn.dataset.event, 1);
        setData(users);
        renderUsers(users);
      });
    }
  );
  
  document.querySelectorAll(".user-detail-input").forEach(input =>
    input.oninput = (e) => {
      const users = getData();
      const idx = parseInt(e.target.dataset.user);
      if (users[idx]) {
        users[idx].details = e.target.value;
        setData(users);
      }
    }
  );
  
  document.querySelectorAll(".event-desc-text").forEach(ta =>
    ta.oninput = (e) => {
      const users = getData();
      const idx = parseInt(e.target.dataset.user);
      const eidx = parseInt(e.target.dataset.event);
      if (users[idx]?.events[eidx]) {
        users[idx].events[eidx].desc = e.target.value;
        setData(users);
      }
    }
  );
};

/**********************************************************
 * TAB SWITCHING
 **********************************************************/
document.querySelectorAll(".tab-btn").forEach(btn =>
  btn.onclick = () => {
    if (btn.dataset.tab === currentTab) return;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentTab = btn.dataset.tab;
    updatePlaceholders();
    document.getElementById('searchInput').value = "";
    renderUsers(getData());
  }
);

/**********************************************************
 * SEARCH
 **********************************************************/
document.getElementById('searchInput').oninput = (e) => {
  const v = e.target.value.toLowerCase();
  renderUsers(getData().filter(u => u.name.toLowerCase().includes(v) || u.phone.includes(v)));
};

/**********************************************************
 * CONFIRM MODAL
 **********************************************************/
const confirmModal = document.querySelector(".confirm-modal");
let confirmCb = null;

const confirmDelete = (title, msg, cb) => {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmMessage").textContent = msg;
  confirmCb = cb;
  confirmModal.classList.remove("hidden");
};

document.querySelector(".btn-confirm-cancel").onclick = () => {
  confirmModal.classList.add("hidden");
  confirmCb = null;
};

document.querySelector(".btn-confirm-delete").onclick = () => {
  if (confirmCb) confirmCb();
  confirmModal.classList.add("hidden");
  confirmCb = null;
};

confirmModal.onclick = (e) => {
  if (e.target === confirmModal) {
    confirmModal.classList.add("hidden");
    confirmCb = null;
  }
};

/**********************************************************
 * USER MODAL
 **********************************************************/
const userModal = document.createElement("div");
userModal.className = "modal hidden";
userModal.innerHTML = `
  <div class="modal-box">
    <button class="modal-close">✕</button>
    <h3 id="userModalTitle">Add</h3>
    <input id="userName" placeholder="Name" required>
    <input id="userPhone" placeholder="Phone Number" type="tel" required>
    <textarea id="userDetails" placeholder="Address, notes, etc. (Optional)"></textarea>
    <button class="modal-save" id="saveUserBtn">Save</button>
  </div>`;
document.body.appendChild(userModal);

let editIdx = null;

document.getElementById('addBtn').onclick = () => {
  editIdx = null;
  document.getElementById("userModalTitle").textContent = currentTab === 'sell' ? 'Add Customer' : 'Add Company';
  userName.value = userPhone.value = userDetails.value = "";
  userModal.classList.remove("hidden");
};

const openEditUserModal = (idx) => {
  editIdx = idx;
  const user = getData()[idx];
  document.getElementById("userModalTitle").textContent = currentTab === 'sell' ? 'Edit Customer' : 'Edit Company';
  userName.value = user.name;
  userPhone.value = user.phone;
  userDetails.value = user.details || "";
  userModal.classList.remove("hidden");
};

userModal.querySelector(".modal-close").onclick = () => {
  userModal.classList.add("hidden");
  editIdx = null;
};

document.getElementById("saveUserBtn").onclick = () => {
  const name = userName.value.trim();
  const phone = userPhone.value.trim();
  const details = userDetails.value.trim();

  if (!name || !phone) return alert("Name and phone required");
  if (!/^\d{10}$/.test(phone)) return alert("Enter valid 10-digit phone");

  const users = getData();
  if (editIdx !== null) {
    users[editIdx] = { ...users[editIdx], name, phone, details };
  } else {
    users.push({ id: Date.now(), name, phone, details, events: [] });
  }

  setData(users);
  userModal.classList.add("hidden");
  editIdx = null;
  renderUsers(users);
};

/**********************************************************
 * EVENT MODAL
 **********************************************************/
const eventModal = document.createElement("div");
eventModal.className = "modal hidden";
eventModal.innerHTML = `
  <div class="modal-box">
    <button class="modal-close">✕</button>
    <h3>Add Transaction</h3>
    <select id="evType"><option value="">Select Type</option></select>
    <input id="evPay" placeholder="Payment Method (Cash, UPI)" required>
    <input id="evDate" type="date" required>
    <input id="evAmount" type="number" placeholder="Amount" min="0" step="0.01" required>
    <textarea id="evDesc" placeholder="Description (Optional)"></textarea>
    <button class="modal-save">Save</button>
  </div>`;
document.body.appendChild(eventModal);

evDate.valueAsDate = new Date();
let activeIdx = null;

const openEventModal = (i) => {
  activeIdx = i;
  evType.innerHTML = currentTab === 'sell' 
    ? '<option value="">Select Type</option><option value="receive">Received Payment</option><option value="sell">Sold Item</option>'
    : '<option value="">Select Type</option><option value="bought">Bought Item</option><option value="paid">Paid to Company</option>';
  eventModal.classList.remove("hidden");
};

eventModal.querySelector(".modal-close").onclick = () => {
  eventModal.classList.add("hidden");
  activeIdx = null;
};

eventModal.querySelector(".modal-save").onclick = () => {
  const type = evType.value;
  const pay = evPay.value.trim();
  const date = evDate.value;
  const amt = parseFloat(evAmount.value);
  const desc = evDesc.value.trim();

  if (!type || !pay || !date || !amt || amt <= 0) return alert("Fill all required fields");

  const users = getData();
  const label = currentTab === 'sell' 
    ? (type === "receive" ? "Received" : "Sold")
    : (type === "bought" ? "Bought" : "Paid");

  users[activeIdx].events.push({ id: Date.now(), type, label, payMethod: pay, date, amount: amt, desc });
  setData(users);
  eventModal.classList.add("hidden");
  
  evType.value = evPay.value = evAmount.value = evDesc.value = "";
  evDate.valueAsDate = new Date();
  activeIdx = null;
  renderUsers(users);
};

/**********************************************************
 * PDF GENERATION
 **********************************************************/
const generatePDF = (userIdx) => {
  const user = getData()[userIdx];
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const margin = 20;
  let y = 20;
  
  const checkPage = (neededSpace = 10) => {
    if (y + neededSpace > 280) {
      doc.addPage();
      y = 20;
    }
  };
  
  // Title
  doc.setFontSize(16);
  doc.text(currentTab === 'sell' ? 'Customer Account Statement' : 'Supplier Account Statement', margin, y);
  y += 10;
  
  doc.setLineWidth(0.5);
  doc.line(margin, y, 190, y);
  y += 10;
  
  // Info
  doc.setFontSize(12);
  doc.text(`Name: ${user.name}`, margin, y);
  y += 7;
  doc.text(`Phone: ${user.phone}`, margin, y);
  y += 7;
  
  if (user.details) {
    const detailLines = doc.splitTextToSize(`Details: ${user.details}`, 170);
    detailLines.forEach(line => {
      checkPage();
      doc.text(line, margin, y);
      y += 7;
    });
  }
  
  y += 3;
  doc.line(margin, y, 190, y);
  y += 10;
  
  // Balance Summary
  const balance = calcBalance(user.events);
  doc.setFontSize(13);
  
  if (currentTab === 'sell') {
    if (balance >= 0) {
      doc.text(`Advance Received: Rs. ${balance}`, margin, y);
      y += 6;
      doc.setFontSize(10);
      doc.text(`(You need to give items or return money to customer)`, margin, y);
    } else {
      doc.text(`Amount Pending: Rs. ${Math.abs(balance)}`, margin, y);
      y += 6;
      doc.setFontSize(10);
      doc.text(`(Customer needs to pay you)`, margin, y);
    }
  } else {
    if (balance >= 0) {
      doc.text(`Payment Pending: Rs. ${balance}`, margin, y);
      y += 6;
      doc.setFontSize(10);
      doc.text(`(You need to pay company)`, margin, y);
    } else {
      doc.text(`Advance Paid: Rs. ${Math.abs(balance)}`, margin, y);
      y += 6;
      doc.setFontSize(10);
      doc.text(`(Company needs to deliver goods or return money)`, margin, y);
    }
  }
  
  y += 10;
  doc.setLineWidth(0.5);
  doc.line(margin, y, 190, y);
  y += 10;
  
  // Transactions
  doc.setFontSize(14);
  doc.text('Transaction History', margin, y);
  y += 10;
  
  if (user.events.length === 0) {
    doc.setFontSize(11);
    doc.text('No transactions', margin, y);
  } else {
    const sortedEvents = [...user.events].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Table header
    doc.setFontSize(10);
    doc.text('Date', margin, y);
    doc.text('Type', margin + 35, y);
    doc.text('Amount (Rs.)', margin + 70, y);
    doc.text('Payment', margin + 115, y);
    y += 5;
    doc.line(margin, y, 190, y);
    y += 7;
    
    let totalProfit = 0;
    let totalLoss = 0;
    
    sortedEvents.forEach((event) => {
      checkPage(25);
      
      doc.setFontSize(10);
      doc.text(formatDate(event.date), margin, y);
      doc.text(event.label, margin + 35, y);
      doc.text(event.amount.toString(), margin + 70, y);
      doc.text(event.payMethod, margin + 115, y);
      y += 5;
      
      if (event.desc) {
        doc.setFontSize(9);
        const descLines = doc.splitTextToSize(`Note: ${event.desc}`, 170);
        descLines.forEach(line => {
          checkPage();
          doc.text(line, margin + 5, y);
          y += 5;
        });
      }
      
      y += 3;
      doc.setLineWidth(0.1);
      doc.line(margin, y, 190, y);
      y += 7;
      
      if (event.type === 'receive' || event.type === 'bought') {
        totalProfit += event.amount;
      } else {
        totalLoss += event.amount;
      }
    });
    
    // Summary totals
    y += 5;
    doc.setLineWidth(0.5);
    doc.line(margin, y, 190, y);
    y += 8;
    
    doc.setFontSize(11);
    if (currentTab === 'sell') {
      doc.text(`Total Received: Rs. ${totalProfit}`, margin, y);
      y += 7;
      doc.text(`Total Sold: Rs. ${totalLoss}`, margin, y);
      y += 7;
      doc.text(`Balance: Rs. ${balance >= 0 ? '+' : ''}${balance}`, margin, y);
      y += 5;
      doc.setFontSize(9);
      doc.text(`(Positive = You have extra money, Negative = Customer owes you)`, margin, y);
    } else {
      doc.text(`Total Bought: Rs. ${totalProfit}`, margin, y);
      y += 7;
      doc.text(`Total Paid: Rs. ${totalLoss}`, margin, y);
      y += 7;
      doc.text(`Balance: Rs. ${balance >= 0 ? '+' : ''}${balance}`, margin, y);
      y += 5;
      doc.setFontSize(9);
      doc.text(`(Positive = You need to pay, Negative = Company owes you)`, margin, y);
    }
  }
  
  // Footer
  doc.setFontSize(8);
  const dateStr = new Date().toLocaleDateString('en-IN');
  const timeStr = new Date().toLocaleTimeString('en-IN');
  doc.text(`Generated on: ${dateStr} at ${timeStr}`, margin, 285);
  
  // Save
  const fileName = `${user.name.replace(/[^a-zA-Z0-9]/g, '_')}_statement.pdf`;
  doc.save(fileName);
};

/**********************************************************
 * INIT
 **********************************************************/
updatePlaceholders();
renderUsers(getData());