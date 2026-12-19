var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");
var searchInput = document.getElementById("searchInput");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");
var modalEl = document.getElementById("addContactModal");
var contactModal = bootstrap.Modal.getOrCreateInstance(modalEl);

var contactList = [];
var currentPhoto = "";
var updatedIndex = 0;

if (localStorage.getItem("contactList") !== null) {
    contactList = JSON.parse(localStorage.getItem("contactList"));
}
refreshAll();

saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", search);

function addContact() {
    var contact = getContactFromInputs();
    var error = validateContact(contact, -1);
    if (error) {
        Swal.fire({ icon: "error", title: "Invalid data", text: error });
        return;
    }
    contactList.push(contact);
    saveToStorage();
    refreshAll();
    contactModal.hide();
    Swal.fire({ icon: "success", title: "Contact added successfully", timer: 1500, showConfirmButton: false });
}

function getContactFromInputs() {
    return {
        name: fullNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        address: addressInput.value.trim(),
        group: groupInput.value,
        notes: notesInput.value.trim(),
        isFavorite: isFavoriteInput.checked,
        isEmergency: isEmergencyInput.checked,
        photo: currentPhoto
    };
}

function validateContact(contact, ignoreIndex) {
    var nameRegex = /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s]{2,29}$/;
    var phoneRegex = /^01[0125][0-9]{8}$/;
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!nameRegex.test(contact.name)) {
        return "Name must be 3 to 30 letters only (no numbers or symbols).";
    }
    if (!phoneRegex.test(contact.phone)) {
        return "Enter a valid Egyptian phone number, e.g. 01012345678.";
    }
    if (contact.email !== "" && !emailRegex.test(contact.email)) {
        return "Enter a valid email address, e.g. name@example.com.";
    }
    for (var i = 0; i < contactList.length; i++) {
        if (i !== ignoreIndex && contactList[i].phone === contact.phone) {
            return "This phone number already exists in your contacts.";
        }
    }
    return "";
}

function displayContacts(contacts) {
    if (contactList.length === 0) {
        document.getElementById("rowData").innerHTML = `
        <div class="col-12">
            <p class="alert alert-info text-center">No contacts yet. Click "Add Contact" to get started.</p>
        </div>`;
        return;
    }
    if (contacts.length === 0) {
        document.getElementById("rowData").innerHTML = `
        <div class="col-12">
            <p class="alert alert-danger text-center">No contacts found</p>
        </div>`;
        return;
    }

    var cartona = "";
    for (var i = 0; i < contacts.length; i++) {
        var c = contacts[i];
        var originalIndex = contactList.indexOf(c);

        var avatarClass = "contact-avatar";
        if (c.isFavorite) avatarClass += " favorite";
        if (c.isEmergency) avatarClass += " emergency";

        var avatar = c.photo
            ? `<img src="${c.photo}" alt="${c.name}" style="border-radius:12px">`
            : getInitials(c.name);
        var avatarStyle = c.photo ? "" : `style="background:${getColor(c.name)}"`;

        var groupName = c.group === "" ? "other" : c.group;

        cartona += `
        <div class="col-md-6">
            <div class="contact-card">
                <div class="contact-header">
                    <div class="${avatarClass}" ${avatarStyle}>${avatar}</div>
                    <div class="contact-info">
                        <h4>${c.name}</h4>
                    </div>
                </div>
                <div class="contact-details">
                    <div class="contact-detail phone">
                        <i class="fas fa-phone"></i>
                        <span>${c.phone}</span>
                    </div>
                    ${c.email !== "" ? `
                    <div class="contact-detail email">
                        <i class="fas fa-envelope"></i>
                        <span>${c.email}</span>
                    </div>` : ""}
                    ${c.address !== "" ? `
                    <div class="contact-detail address">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${c.address}</span>
                    </div>` : ""}
                </div>
                <div class="contact-tags">
                    <span class="tag ${groupName}">${groupName.charAt(0).toUpperCase() + groupName.slice(1)}</span>
                    ${c.isEmergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>` : ""}
                </div>
                <div class="contact-actions">
                    <a class="contact-action call" href="tel:${c.phone}" title="Call"><i class="fas fa-phone"></i></a>
                    ${c.email !== "" ? `<a class="contact-action email" href="mailto:${c.email}" title="Email"><i class="fas fa-envelope"></i></a>` : ""}
                    <button type="button" class="contact-action favorite ${c.isFavorite ? "active" : ""}" onclick="toggleFavorite(${originalIndex})" title="Favorite">
                        <i class="${c.isFavorite ? "fas" : "far"} fa-star"></i>
                    </button>
                    <button type="button" class="contact-action emergency ${c.isEmergency ? "active" : ""}" onclick="toggleEmergency(${originalIndex})" title="Emergency">
                        <i class="${c.isEmergency ? "fas" : "far"} fa-heart"></i>
                    </button>
                    <button type="button" class="contact-action" onclick="setDataToInputs(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button type="button" class="contact-action delete" onclick="deleteContact(${originalIndex})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
        `;
    }
    document.getElementById("rowData").innerHTML = cartona;
}

function showSidebar() {
    var favCartona = "";
    var emgCartona = "";

    for (var i = 0; i < contactList.length; i++) {
        var c = contactList[i];
        var avatar = c.photo ? `<img src="${c.photo}" alt="${c.name}">` : getInitials(c.name);
        var avatarStyle = c.photo ? "" : `style="background:${getColor(c.name)}"`;

        if (c.isFavorite) {
            favCartona += `
            <div class="sidebar-contact-card">
                <div class="sidebar-contact-avatar" ${avatarStyle}>${avatar}</div>
                <div class="sidebar-contact-info">
                    <h5>${c.name}</h5>
                    <p>${c.phone}</p>
                </div>
                <a class="sidebar-call-btn favorites-call" href="tel:${c.phone}"><i class="fas fa-phone"></i></a>
            </div>`;
        }
        if (c.isEmergency) {
            emgCartona += `
            <div class="sidebar-contact-card">
                <div class="sidebar-contact-avatar" ${avatarStyle}>${avatar}</div>
                <div class="sidebar-contact-info">
                    <h5>${c.name}</h5>
                    <p>${c.phone}</p>
                </div>
                <a class="sidebar-call-btn emergency-call" href="tel:${c.phone}"><i class="fas fa-phone"></i></a>
            </div>`;
        }
    }

    if (favCartona === "") favCartona = `<p class="empty-state">No favorites yet</p>`;
    if (emgCartona === "") emgCartona = `<p class="empty-state">No emergency contacts yet</p>`;

    document.getElementById("favoritesList").innerHTML = favCartona;
    document.getElementById("emergencyList").innerHTML = emgCartona;
}

function updateCounters() {
    var favCount = 0;
    var emgCount = 0;
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].isFavorite) favCount++;
        if (contactList[i].isEmergency) emgCount++;
    }
    document.getElementById("totalContacts").innerHTML = contactList.length;
    document.getElementById("contactsCount").innerHTML = contactList.length;
    document.getElementById("favoritesCount").innerHTML = favCount;
    document.getElementById("emergencyCount").innerHTML = emgCount;
}

function refreshAll() {
    search();
    showSidebar();
    updateCounters();
}

function search() {
    var searchValue = searchInput.value.trim().toLowerCase();
    var filteredContacts = [];
    for (var i = 0; i < contactList.length; i++) {
        if (
            contactList[i].name.toLowerCase().includes(searchValue) ||
            contactList[i].phone.includes(searchValue) ||
            contactList[i].email.toLowerCase().includes(searchValue)
        ) {
            filteredContacts.push(contactList[i]);
        }
    }
    displayContacts(filteredContacts);
}

function deleteContact(index) {
    Swal.fire({
        title: "Are you sure?",
        text: "Do you really want to delete " + contactList[index].name + "?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#718096",
        confirmButtonText: "Yes, delete it"
    }).then(function (result) {
        if (result.isConfirmed) {
            contactList.splice(index, 1);
            saveToStorage();
            refreshAll();
            Swal.fire({ icon: "success", title: "Contact deleted", timer: 1500, showConfirmButton: false });
        }
    });
}

function toggleFavorite(index) {
    contactList[index].isFavorite = !contactList[index].isFavorite;
    saveToStorage();
    refreshAll();
}

function toggleEmergency(index) {
    contactList[index].isEmergency = !contactList[index].isEmergency;
    saveToStorage();
    refreshAll();
}

function setDataToInputs(index) {
    updatedIndex = index;
    var c = contactList[index];

    fullNameInput.value = c.name;
    phoneInput.value = c.phone;
    emailInput.value = c.email;
    addressInput.value = c.address;
    groupInput.value = c.group;
    notesInput.value = c.notes;
    isFavoriteInput.checked = c.isFavorite;
    isEmergencyInput.checked = c.isEmergency;
    currentPhoto = c.photo;
    showPhoto(currentPhoto);

    modalTitle.innerHTML = "Edit Contact";
    saveBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
    contactModal.show();
}

function updateContact() {
    var contact = getContactFromInputs();
    var error = validateContact(contact, updatedIndex);
    if (error) {
        Swal.fire({ icon: "error", title: "Invalid data", text: error });
        return;
    }
    contactList[updatedIndex] = contact;
    saveToStorage();
    refreshAll();
    contactModal.hide();
    Swal.fire({ icon: "success", title: "Contact updated successfully", timer: 1500, showConfirmButton: false });
}

photoInput.addEventListener("change", function () {
    if (photoInput.files.length === 0) return;
    var file = photoInput.files[0];

    if (file.size > 500 * 1024) {
        Swal.fire({ icon: "warning", title: "Image too large", text: "Please choose an image smaller than 500KB." });
        photoInput.value = "";
        return;
    }

    var reader = new FileReader();
    reader.onload = function () {
        currentPhoto = reader.result;
        showPhoto(currentPhoto);
    };
    reader.readAsDataURL(file);
});

function showPhoto(src) {
    if (src === "") {
        photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
    } else {
        photoPreview.innerHTML = `<img src="${src}" alt="Contact photo">`;
    }
}


function resetInputs() {
    fullNameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    addressInput.value = "";
    groupInput.value = "";
    notesInput.value = "";
    isFavoriteInput.checked = false;
    isEmergencyInput.checked = false;
    photoInput.value = "";
    currentPhoto = "";
    showPhoto("");
    modalTitle.innerHTML = "Add New Contact";
    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}

modalEl.addEventListener("hidden.bs.modal", resetInputs);

function saveToStorage() {
    localStorage.setItem("contactList", JSON.stringify(contactList));
}

function getInitials(name) {
    var parts = name.trim().split(/\s+/);
    var initials = parts[0].charAt(0);
    if (parts.length > 1) initials += parts[1].charAt(0);
    return initials.toUpperCase();
}

function getColor(name) {
    var colors = ["#3b82f6", "#6366f1", "#10b981", "#f97316", "#ef4444", "#ec4899", "#eab308", "#0ea5e9"];
    var sum = 0;
    for (var i = 0; i < name.length; i++) {
        sum += name.charCodeAt(i);
    }
    return colors[sum % colors.length];
}