document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Custom Cursor Effect
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 400, fill: 'forwards' });
    });

    // ขยายเคอร์เซอร์เมื่อชี้ปุ่มหรือลิงก์
    const hoverTargets = document.querySelectorAll('a, button, .tilt-card');
    hoverTargets.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // 2. 3D Tilt Card Effect (เอียงตามเมาส์แบบ 3 มิติ)
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -12;
            const rotateY = ((x - centerX) / centerX) * 12;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });

    // 3. Magnetic Button Effect (ปุ่มดูดตามเมาส์)
    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0px, 0px)`;
        });
    });

    // 4. Interactive Color Switcher (เปลี่ยนสีกระเป๋าแบบเรียลไทม์)
    const dots = document.querySelectorAll('.dot');
    const showcaseImg = document.getElementById('showcaseImg');
    const colorName = document.getElementById('colorName');

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            dots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            showcaseImg.style.filter = dot.dataset.filter;
            colorName.textContent = dot.dataset.color;
        });
    });

    // 5. Category Filter (กรองหมวดหมู่กระเป๋า)
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            document.querySelectorAll('.product-card').forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Product catalog is stored locally for this browser.
    const productGrid = document.getElementById('productGrid');
    const catalogStorageKey = 'aethera-products';
    const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
    const defaultCatalog = Array.from(productGrid.querySelectorAll('.product-card')).map((card, index) => {
        const button = card.querySelector('.add-to-cart');
        return {
            id: button.dataset.id || `product-${index + 1}`,
            name: button.dataset.name,
            price: Number(button.dataset.price),
            img: button.dataset.img,
            category: card.dataset.category || 'tote',
            visible: true
        };
    });
    let catalog = defaultCatalog;
    try {
        const savedCatalog = JSON.parse(localStorage.getItem(catalogStorageKey));
        if (Array.isArray(savedCatalog)) catalog = savedCatalog;
    } catch (error) {
        localStorage.removeItem(catalogStorageKey);
    }
    catalog = catalog.map((product) => (
        product.id === 'p1' || product.name === 'AURA TOTE PRO'
            ? { ...product, img: 'aura-tote-pro.jpg' }
            : product
    ));

    const productColorOptions = [
        { name: 'Ivory', color: '#e8ddcb', filter: 'none' },
        { name: 'Noir', color: '#292727', filter: 'grayscale(0.75) brightness(0.62)' },
        { name: 'Rose', color: '#a95163', filter: 'hue-rotate(320deg) saturate(1.25)' },
        { name: 'Olive', color: '#69734f', filter: 'hue-rotate(65deg) saturate(0.72)' }
    ];

    const renderCatalog = () => {
        productGrid.innerHTML = catalog.filter((product) => product.visible !== false).map((product) => `
            <div class="product-card tilt-card reveal active" data-category="${escapeHTML(product.category)}" data-selected-color="${productColorOptions[0].name}" data-selected-filter="${productColorOptions[0].filter}">
                <div class="product-img-box">
                    <img src="${escapeHTML(product.img)}" alt="${escapeHTML(product.name)}" loading="lazy">
                </div>
                <div class="product-details">
                    <span class="cat">${escapeHTML(product.category.toUpperCase())}</span>
                    <h3>${escapeHTML(product.name)}</h3>
                    <div class="product-color-picker">
                        <span class="product-color-label">สี: <strong class="selected-product-color">${productColorOptions[0].name}</strong></span>
                        <div class="product-color-options" aria-label="เลือกสี ${escapeHTML(product.name)}">
                            ${productColorOptions.map((option, index) => `
                                <button class="product-color-swatch${index === 0 ? ' active' : ''}" type="button" style="--swatch-color: ${option.color}" data-color="${option.name}" data-filter="${option.filter}" aria-label="สี ${option.name}" aria-pressed="${index === 0}"></button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="product-bottom">
                        <span class="price">฿${Number(product.price).toLocaleString()}</span>
                        <button class="add-icon-btn add-to-cart" type="button" data-id="${escapeHTML(product.id)}" data-name="${escapeHTML(product.name)}" data-price="${Number(product.price)}" data-img="${escapeHTML(product.img)}" aria-label="เพิ่ม ${escapeHTML(product.name)} ลงตะกร้า">+</button>
                    </div>
                </div>
            </div>
        `).join('');
    };
    renderCatalog();

    const adminProductList = document.getElementById('adminProductList');
    const adminProductCount = document.getElementById('adminProductCount');
    const renderAdminProducts = () => {
        adminProductCount.textContent = catalog.length;
        adminProductList.innerHTML = catalog.map((product) => `
            <form class="admin-product" data-product-id="${escapeHTML(product.id)}">
                <img class="admin-product-image" src="${escapeHTML(product.img)}" alt="${escapeHTML(product.name)}">
                <div class="admin-fields">
                    <label>ชื่อสินค้า<input name="name" value="${escapeHTML(product.name)}" required maxlength="60"></label>
                    <label>ราคา (บาท)<input name="price" type="number" min="0" step="1" value="${Number(product.price)}" required></label>
                    <label>หมวดหมู่<select name="category">
                        <option value="tote" ${product.category === 'tote' ? 'selected' : ''}>Tote Bag</option>
                        <option value="crossbody" ${product.category === 'crossbody' ? 'selected' : ''}>Crossbody</option>
                        <option value="mini" ${product.category === 'mini' ? 'selected' : ''}>Mini Bag</option>
                    </select></label>
                    <label class="wide-field">ลิงก์รูปภาพ<input name="img" type="url" value="${escapeHTML(product.img)}" required></label>
                    <label class="visibility-field"><input name="visible" type="checkbox" ${product.visible !== false ? 'checked' : ''}> แสดงบนหน้าร้าน</label>
                </div>
                <div class="admin-product-actions">
                    <button class="admin-save-btn" type="submit">บันทึก</button>
                    <button class="admin-delete-btn" type="button" data-delete-product="${escapeHTML(product.id)}">ลบสินค้า</button>
                </div>
            </form>
        `).join('');
    };

    const saveCatalog = () => {
        localStorage.setItem(catalogStorageKey, JSON.stringify(catalog));
        renderCatalog();
        renderAdminProducts();
    };

    // 6. Scroll Reveal Animation
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        reveals.forEach(el => {
            const windowHeight = window.innerHeight;
            const elementTop = el.getBoundingClientRect().top;
            if (elementTop < windowHeight - 80) {
                el.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    // 7. Shopping Cart System (ระบบตะกร้าสินค้า)
    let cart = [];
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const toast = document.getElementById('toast');

    const toggleCart = (open) => {
        cartDrawer.classList.toggle('open', open);
        cartOverlay.classList.toggle('open', open);
    };

    document.getElementById('openCartBtn').addEventListener('click', () => toggleCart(true));
    document.getElementById('closeCartBtn').addEventListener('click', () => toggleCart(false));
    cartOverlay.addEventListener('click', () => toggleCart(false));

    const showToast = (msg) => {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    };

    const updateCartUI = () => {
        cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
        const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        cartTotal.textContent = `฿${total.toLocaleString()}`;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">ยังไม่มีสินค้าในตะกร้า</p>';
            return;
        }

        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <img src="${escapeHTML(item.img)}" alt="${escapeHTML(item.name)}" style="filter: ${escapeHTML(item.filter || 'none')}">
                <div class="cart-item-info">
                    <h4>${escapeHTML(item.name)}</h4>
                    <p class="cart-item-color">สี: ${escapeHTML(item.color || 'Ivory')}</p>
                    <p>฿${item.price.toLocaleString()} x ${item.qty}</p>
                </div>
                <button class="remove-btn" onclick="removeItem(${index})">ลบ</button>
            </div>
        `).join('');
    };

    window.removeItem = (index) => {
        cart.splice(index, 1);
        updateCartUI();
    };

    document.addEventListener('click', (event) => {
        const swatch = event.target.closest('.product-color-swatch');
        if (!swatch) return;
        const card = swatch.closest('.product-card');
        const { color, filter } = swatch.dataset;
        card.dataset.selectedColor = color;
        card.dataset.selectedFilter = filter;
        card.querySelector('.product-img-box img').style.filter = filter;
        card.querySelector('.selected-product-color').textContent = color;
        card.querySelectorAll('.product-color-swatch').forEach((option) => {
            const active = option === swatch;
            option.classList.toggle('active', active);
            option.setAttribute('aria-pressed', String(active));
        });
    });

    document.addEventListener('click', (event) => {
        const btn = event.target.closest('.add-to-cart');
        if (!btn) return;
        const { id, name, price, img } = btn.dataset;
        const productCard = btn.closest('.product-card');
        const color = productCard?.dataset.selectedColor || (id === 'eclipse-01' ? colorName.textContent : 'Ivory');
        const filter = productCard?.dataset.selectedFilter || (id === 'eclipse-01' ? showcaseImg.style.filter : 'none');
        const existing = cart.find(item => item.id === id && item.color === color);
        if (existing) {
            existing.qty++;
        } else {
            cart.push({ id, name, price: Number(price), img, color, filter, qty: 1 });
        }
        updateCartUI();
        showToast(`เพิ่ม "${name} - ${color}" ลงตะกร้าแล้ว ✨`);
    });

    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('กรุณาเลือกสินค้าก่อนชำระเงิน');
            return;
        }
        alert('ขอบคุณที่สั่งซื้อ! ระบบกำลังพาคุณไปยังหน้าชำระเงิน...');
        cart = [];
        updateCartUI();
        toggleCart(false);
    });

    // Admin access is client-side only; use a server for real authentication.
    const adminOverlay = document.getElementById('adminOverlay');
    const adminLoginForm = document.getElementById('adminLoginForm');
    const adminContent = document.getElementById('adminContent');
    const adminLoginError = document.getElementById('adminLoginError');
    const closeAdmin = () => {
        adminOverlay.classList.remove('open');
        adminOverlay.setAttribute('aria-hidden', 'true');
    };

    document.getElementById('openAdminBtn').addEventListener('click', () => {
        adminOverlay.classList.add('open');
        adminOverlay.setAttribute('aria-hidden', 'false');
        document.getElementById('adminPassword').focus();
    });
    document.getElementById('closeAdminBtn').addEventListener('click', closeAdmin);
    adminOverlay.addEventListener('click', (event) => {
        if (event.target === adminOverlay) closeAdmin();
    });
    adminLoginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (adminLoginForm.elements.password.value === '240353') {
            adminLoginError.textContent = '';
            adminLoginForm.hidden = true;
            adminContent.hidden = false;
            renderAdminProducts();
        } else {
            adminLoginError.textContent = 'รหัสไม่ถูกต้อง กรุณาลองอีกครั้ง';
            adminLoginForm.elements.password.select();
        }
        adminLoginForm.reset();
    });
    document.getElementById('adminLogoutBtn').addEventListener('click', () => {
        adminContent.hidden = true;
        adminLoginForm.hidden = false;
        closeAdmin();
    });

    adminProductList.addEventListener('submit', (event) => {
        const form = event.target.closest('.admin-product');
        if (!form) return;
        event.preventDefault();
        const product = catalog.find((item) => item.id === form.dataset.productId);
        if (!product) return;
        product.name = form.elements.name.value.trim();
        product.price = Number(form.elements.price.value);
        product.category = form.elements.category.value;
        product.img = form.elements.img.value.trim();
        product.visible = form.elements.visible.checked;
        saveCatalog();
    });
    adminProductList.addEventListener('click', (event) => {
        const deleteButton = event.target.closest('[data-delete-product]');
        if (!deleteButton) return;
        catalog = catalog.filter((product) => product.id !== deleteButton.dataset.deleteProduct);
        saveCatalog();
    });
    document.getElementById('newProductForm').addEventListener('submit', (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        catalog.push({
            id: `product-${Date.now()}`,
            name: form.elements.name.value.trim(),
            price: Number(form.elements.price.value),
            category: form.elements.category.value,
            img: form.elements.img.value.trim(),
            visible: true
        });
        form.reset();
        saveCatalog();
    });
});