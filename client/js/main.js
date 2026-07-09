const apiBase = '/api';

function showToast(message, type = 'success') {
  const toastArea = document.getElementById('toastArea');
  if (!toastArea) return;
  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center text-bg-${type} border-0 show m-2`;
  toastEl.setAttribute('role', 'alert');
  toastEl.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" onclick="this.closest('.toast').remove()"></button></div>`;
  toastArea.appendChild(toastEl);
  setTimeout(() => toastEl.remove(), 4000);
}

async function postJson(url, data) {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data)
  });
  return resp.json();
}

async function getJson(url) {
  const resp = await fetch(url, { credentials: 'include' });
  return resp.json();
}

async function requireAuth() {
  const session = await getJson(`${apiBase}/auth/session`);
  if (!session.authenticated) {
    window.location.href = '/pages/login.html';
    return null;
  }
  return session.user;
}

async function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const result = await postJson(`${apiBase}/auth/login`, { username, password });
  if (result.error) {
    showToast(result.error, 'danger');
    return;
  }
  window.location.href = '/pages/dashboard.html';
}

async function handleLogout() {
  await postJson(`${apiBase}/auth/logout`, {});
  window.location.href = '/pages/login.html';
}

function buildNav(user) {
  const navUser = document.getElementById('navUser');
  if (navUser) {
    navUser.textContent = `${user.full_name} (${user.role})`;
  }
}

function isAdminUser(user) {
  return user?.role === 'Admin';
}

function setAdminButtonVisibility(user, buttonId) {
  const button = document.getElementById(buttonId);
  if (button) {
    button.style.display = isAdminUser(user) ? 'inline-block' : 'none';
  }
}

async function loadCategoryOptions(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;
  try {
    const categories = await getJson(`${apiBase}/categories`);
    select.innerHTML = '<option value="">Select a category</option>';
    categories.forEach(category => {
      select.innerHTML += `<option value="${category.id}">${category.name}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadSupplierOptions(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;
  try {
    const suppliers = await getJson(`${apiBase}/suppliers`);
    select.innerHTML = '<option value="">Select a supplier</option>';
    suppliers.forEach(supplier => {
      select.innerHTML += `<option value="${supplier.id}">${supplier.supplier_name}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

function toggleProductForm(show) {
  const section = document.getElementById('productFormSection');
  const form = document.getElementById('productForm');
  if (!section || !form) return;
  section.classList.toggle('d-none', !show);
  if (!show) {
    form.reset();
    document.getElementById('productId').value = '';
  }
}

async function submitProductForm(event) {
  event.preventDefault();
  const user = await requireAuth();
  if (!isAdminUser(user)) {
    showToast('Only administrators can add products.', 'danger');
    return;
  }

  const form = event.target;
  const payload = {
    barcode: form.barcode.value.trim(),
    name: form.name.value.trim(),
    category_id: Number(form.category_id.value),
    brand: form.brand.value.trim(),
    supplier_id: form.supplier_id.value ? Number(form.supplier_id.value) : null,
    purchase_price: Number(form.purchase_price.value || 0),
    selling_price: Number(form.selling_price.value || 0),
    quantity: Number(form.quantity.value || 0),
    manufacturing_date: form.manufacturing_date.value || null,
    expiry_date: form.expiry_date.value || null,
    gst_percentage: Number(form.gst_percentage.value || 0),
    description: form.description.value.trim(),
    status: form.status.value
  };

  const productId = form.productId.value;
  const method = productId ? 'PUT' : 'POST';
  const url = productId ? `${apiBase}/products/${productId}` : `${apiBase}/products`;
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    showToast(result.error || 'Unable to save product.', 'danger');
    return;
  }
  showToast(result.message || 'Product saved.', 'success');
  toggleProductForm(false);
  loadProducts();
}

function toggleUserForm(show) {
  const section = document.getElementById('userFormSection');
  const form = document.getElementById('userForm');
  if (!section || !form) return;
  section.classList.toggle('d-none', !show);
  if (!show) {
    form.reset();
    document.getElementById('userId').value = '';
  }
}

async function submitUserForm(event) {
  event.preventDefault();
  const user = await requireAuth();
  if (!isAdminUser(user)) {
    showToast('Only administrators can manage users.', 'danger');
    return;
  }

  const form = event.target;
  const payload = {
    username: form.username.value.trim(),
    password: form.password.value,
    full_name: form.full_name.value.trim(),
    role_id: Number(form.role_id.value),
    status: form.status.value
  };

  const userId = form.userId.value;
  const method = userId ? 'PUT' : 'POST';
  const url = userId ? `${apiBase}/users/${userId}` : `${apiBase}/users`;
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    showToast(result.error || 'Unable to save user.', 'danger');
    return;
  }
  showToast(result.message || 'User saved.', 'success');
  toggleUserForm(false);
  loadUsers();
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleDateString('en-GB');
}

function createExpiryBadge(days) {
  if (days < 0) return '<span class="badge badge-expired">Expired</span>';
  if (days <= 30) return '<span class="badge badge-expiry">Near Expiry</span>';
  return '';
}

window.renderChart = function (canvasId, labels, data, label) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (ctx.chartInstance) {
    ctx.chartInstance.destroy();
  }
  ctx.chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label,
        backgroundColor: 'rgba(13, 110, 253, 0.7)',
        borderColor: 'rgba(13, 110, 253, 1)',
        borderWidth: 1,
        data
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      }
    }
  });
};

async function loadDashboard() {
  const user = await requireAuth();
  buildNav(user);
  const summary = await getJson(`${apiBase}/inventory/summary`);
  document.getElementById('cardCurrentStock').textContent = summary.current_stock || 0;
  document.getElementById('cardLowStock').textContent = summary.low_stock || 0;
  document.getElementById('cardOutOfStock').textContent = summary.out_of_stock || 0;
  document.getElementById('cardNearExpiry').textContent = summary.near_expiry || 0;
  document.getElementById('cardExpired').textContent = summary.expired || 0;
}

async function loadProducts() {
  const user = await requireAuth();
  buildNav(user);
  setAdminButtonVisibility(user, 'addProductBtn');
  const searchInput = document.getElementById('productSearch');
  const query = searchInput ? searchInput.value.trim() : '';
  const products = await getJson(`${apiBase}/products?limit=100${query ? `&search=${encodeURIComponent(query)}` : ''}`);
  const tbody = document.querySelector('#productsTable tbody');
  tbody.innerHTML = '';
  products.forEach(product => {
    const expiryDays = product.expiry_date ? Math.floor((new Date(product.expiry_date) - new Date()) / (1000 * 3600 * 24)) : null;
    const badge = expiryDays !== null ? createExpiryBadge(expiryDays) : '';
    tbody.innerHTML += `
      <tr>
        <td>${product.barcode}</td>
        <td>${product.name}</td>
        <td>${product.category_name || ''}</td>
        <td>${product.brand || ''}</td>
        <td>${product.supplier_name || ''}</td>
        <td>${product.quantity}</td>
        <td>${formatCurrency(product.selling_price)}</td>
        <td>${formatDate(product.expiry_date)} ${badge}</td>
      </tr>`;
  });
}

async function loadCategories() {
  const user = await requireAuth();
  buildNav(user);
  const categories = await getJson(`${apiBase}/categories`);
  const tbody = document.querySelector('#categoriesTable tbody');
  tbody.innerHTML = '';
  categories.forEach(cat => {
    tbody.innerHTML += `<tr><td>${cat.name}</td><td>${cat.description || ''}</td><td>${cat.status}</td></tr>`;
  });
}

function toggleSupplierForm(show) {
  const section = document.getElementById('supplierFormSection');
  const form = document.getElementById('supplierForm');
  if (!section || !form) return;
  section.classList.toggle('d-none', !show);
  if (!show) {
    form.reset();
    document.getElementById('supplierId').value = '';
  }
}

async function submitSupplierForm(event) {
  event.preventDefault();
  const user = await requireAuth();
  if (!isAdminUser(user)) {
    showToast('Only administrators can add suppliers.', 'danger');
    return;
  }

  const form = event.target;
  const payload = {
    supplier_name: form.supplier_name.value.trim(),
    contact_person: form.contact_person.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    address: form.address.value.trim(),
    status: form.status.value
  };

  const response = await fetch(`${apiBase}/suppliers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    showToast(result.error || 'Unable to add supplier.', 'danger');
    return;
  }
  showToast(result.message || 'Supplier added.', 'success');
  toggleSupplierForm(false);
  loadSuppliers();
}

async function loadSuppliers() {
  const user = await requireAuth();
  buildNav(user);
  const addButton = document.getElementById('addSupplierBtn');
  if (addButton) {
    addButton.style.display = isAdminUser(user) ? 'inline-block' : 'none';
  }
  const suppliers = await getJson(`${apiBase}/suppliers`);
  const tbody = document.querySelector('#suppliersTable tbody');
  tbody.innerHTML = '';
  suppliers.forEach(s => {
    tbody.innerHTML += `<tr><td>${s.supplier_name}</td><td>${s.contact_person || ''}</td><td>${s.phone || ''}</td><td>${s.email || ''}</td><td>${s.address || ''}</td></tr>`;
  });
}

async function loadInventory() {
  const user = await requireAuth();
  buildNav(user);
  const summary = await getJson(`${apiBase}/inventory/summary`);
  document.getElementById('stockCurrent').textContent = summary.current_stock || 0;
  document.getElementById('stockLow').textContent = summary.low_stock || 0;
  document.getElementById('stockOut').textContent = summary.out_of_stock || 0;
  document.getElementById('stockNearExpiry').textContent = summary.near_expiry || 0;
  document.getElementById('stockExpired').textContent = summary.expired || 0;
  const nearExpiry = await getJson(`${apiBase}/inventory/near-expiry`);
  const expired = await getJson(`${apiBase}/inventory/expired`);
  const nearBody = document.querySelector('#nearExpiryTable tbody');
  nearBody.innerHTML = '';
  nearExpiry.forEach(product => {
    nearBody.innerHTML += `<tr><td>${product.barcode}</td><td>${product.name}</td><td>${product.quantity}</td><td>${formatDate(product.expiry_date)}</td><td>${product.days_to_expiry} days</td></tr>`;
  });
  const expiredBody = document.querySelector('#expiredTable tbody');
  expiredBody.innerHTML = '';
  expired.forEach(product => {
    expiredBody.innerHTML += `<tr><td>${product.barcode}</td><td>${product.name}</td><td>${product.quantity}</td><td>${formatDate(product.expiry_date)}</td></tr>`;
  });
}

async function loadSales() {
  const user = await requireAuth();
  buildNav(user);
  const sales = await getJson(`${apiBase}/sales/today`);
  const tbody = document.querySelector('#salesTable tbody');
  tbody.innerHTML = '';
  sales.forEach(row => {
    tbody.innerHTML += `<tr><td>${row.bill_number}</td><td>${row.customer_name || '-'}</td><td>${formatCurrency(row.grand_total)}</td><td>${row.payment_method}</td><td>${row.cashier}</td><td>${formatDate(row.created_at)}</td></tr>`;
  });
}

async function loadReports() {
  const user = await requireAuth();
  buildNav(user);
  const [daily, monthly, topProducts] = await Promise.all([
    getJson(`${apiBase}/reports/daily`),
    getJson(`${apiBase}/reports/monthly`),
    getJson(`${apiBase}/reports/top-products`)
  ]);

  if (window.renderChart) {
    window.renderChart('dailySalesChart', daily.map(x => x.date), daily.map(x => x.revenue), 'Daily Revenue');
    window.renderChart('monthlyRevenueChart', monthly.map(x => `${x.month}/${x.year}`), monthly.map(x => x.revenue), 'Monthly Revenue');
    window.renderChart('topProductsChart', topProducts.map(x => x.product_name), topProducts.map(x => x.total_quantity), 'Top Selling Products');
  }
}

async function loadUsers() {
  const user = await requireAuth();
  buildNav(user);
  setAdminButtonVisibility(user, 'addUserBtn');
  const users = await getJson(`${apiBase}/users`);
  const tbody = document.querySelector('#usersTable tbody');
  tbody.innerHTML = '';
  users.forEach(u => {
    tbody.innerHTML += `<tr><td>${u.username}</td><td>${u.full_name}</td><td>${u.role}</td><td>${u.status}</td><td>${formatDate(u.created_at)}</td></tr>`;
  });
}

async function loadBillingProducts() {
  const user = await requireAuth();
  buildNav(user);
  const products = await getJson(`${apiBase}/products?limit=200`);
  const productSelect = document.getElementById('billingProductSelect');
  if (!productSelect) return;
  productSelect.innerHTML = '<option value="">Select a product</option>';
  products.forEach(p => {
    productSelect.innerHTML += `<option value="${p.id}" data-price="${p.selling_price}" data-gst="${p.gst_percentage}" data-expiry="${p.expiry_date}">${p.name} (${p.barcode})</option>`;
  });
}

const billingItems = [];

function refreshBillTable() {
  const tbody = document.querySelector('#billingItemsTable tbody');
  tbody.innerHTML = '';
  let subtotal = 0;
  let gstTotal = 0;
  billingItems.forEach((item, idx) => {
    const gstAmount = Number(((item.unit_price * item.qty) * item.gst_percentage / 100).toFixed(2));
    const lineTotal = Number((item.unit_price * item.qty + gstAmount).toFixed(2));
    subtotal += item.unit_price * item.qty;
    gstTotal += gstAmount;
    tbody.innerHTML += `
      <tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>${formatCurrency(item.unit_price)}</n>
        <td>${formatDate(item.expiry_date)}</td>
        <td>${item.gst_percentage}%</td>
        <td>${formatCurrency(lineTotal)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="removeBillItem(${idx})">Remove</button></td>
      </tr>`;
  });
  const grandTotal = subtotal + gstTotal;
  document.getElementById('billingSubtotal').textContent = formatCurrency(subtotal);
  document.getElementById('billingGst').textContent = formatCurrency(gstTotal);
  document.getElementById('billingGrandTotal').textContent = formatCurrency(grandTotal);
}

function addBillingItem() {
  const productSelect = document.getElementById('billingProductSelect');
  const qty = Number(document.getElementById('billingQuantity').value);
  if (!productSelect.value || qty <= 0) {
    showToast('Select a product and quantity.', 'danger');
    return;
  }
  const option = productSelect.selectedOptions[0];
  billingItems.push({
    product_id: Number(option.value),
    name: option.textContent,
    qty,
    unit_price: Number(option.dataset.price),
    gst_percentage: Number(option.dataset.gst),
    expiry_date: option.dataset.expiry
  });
  refreshBillTable();
}

function removeBillItem(index) {
  billingItems.splice(index, 1);
  refreshBillTable();
}

async function submitBill() {
  const customerName = document.getElementById('billingCustomerName').value.trim();
  const paymentMethod = document.getElementById('billingPaymentMethod').value;
  if (billingItems.length === 0) {
    showToast('Add at least one product.', 'danger');
    return;
  }
  const result = await postJson(`${apiBase}/billing/generate`, {
    customer_name: customerName,
    payment_method: paymentMethod,
    items: billingItems.map(item => ({
      product_id: item.product_id,
      quantity: item.qty,
      unit_price: item.unit_price,
      gst_percentage: item.gst_percentage
    }))
  });
  if (result.error) {
    showToast(result.error, 'danger');
    return;
  }
  showToast('Bill saved successfully. Bill ID: ' + result.bill_id);
  window.location.href = `/pages/receipt.html?bill_id=${result.bill_id}`;
}

async function loadReceipt() {
  const params = new URLSearchParams(window.location.search);
  const billId = params.get('bill_id');
  if (!billId) {
    showToast('No bill selected.', 'danger');
    return;
  }
  const data = await getJson(`${apiBase}/billing/invoice/${billId}`);
  if (data.error) {
    showToast(data.error, 'danger');
    return;
  }
  const bill = data.bill;
  const items = data.items;
  document.getElementById('receiptBillNumber').textContent = bill.bill_number;
  document.getElementById('receiptDate').textContent = formatDate(bill.created_at);
  document.getElementById('receiptCashier').textContent = bill.cashier;
  document.getElementById('receiptPaymentMethod').textContent = bill.payment_method;
  document.getElementById('receiptCustomer').textContent = bill.customer_name || 'Walk-in Customer';
  const tbody = document.querySelector('#receiptItems tbody');
  tbody.innerHTML = '';
  items.forEach(item => {
    tbody.innerHTML += `<tr><td>${item.product_name}</td><td>${item.quantity}</td><td>${formatCurrency(item.unit_price)}</td><td>${formatDate(item.expiry_date)}</td><td>${item.gst_percentage}%</td><td>${formatCurrency(item.line_total)}</td></tr>`;
  });
  document.getElementById('receiptSubtotal').textContent = formatCurrency(bill.total_amount);
  document.getElementById('receiptGst').textContent = formatCurrency(bill.gst_amount);
  document.getElementById('receiptGrandTotal').textContent = formatCurrency(bill.grand_total);
}

function printReceipt() {
  window.print();
}
