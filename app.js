document.addEventListener('DOMContentLoaded', function () {
  var menuButton = document.querySelector('.menu-toggle');
  var mainNav = document.querySelector('.main-nav');
  if (menuButton && mainNav) {
    menuButton.addEventListener('click', function () {
      mainNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', mainNav.classList.contains('open'));
    });
  }
  var slides = document.querySelectorAll('.hero-slide');
  if (slides.length > 0) {
    var currentSlide = 0;
    var status = document.getElementById('slideStatus');
    function showSlide(number) {
      slides[currentSlide].classList.remove('active');
      currentSlide = (number + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      if (status) status.textContent = (currentSlide + 1) + ' / ' + slides.length;
    }
    var next = document.getElementById('nextSlide');
    var previous = document.getElementById('prevSlide');
    if (next) next.addEventListener('click', function () { showSlide(currentSlide + 1); });
    if (previous) previous.addEventListener('click', function () { showSlide(currentSlide - 1); });
  }
  var topButton = document.getElementById('backToTop');
  if (topButton) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 300) topButton.classList.add('show');
      else topButton.classList.remove('show');
    });
    topButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  var regionFilter = document.getElementById('regionFilter');
  var priceFilter = document.getElementById('priceFilter');
  var destinationCards = document.querySelectorAll('.destination-card');
  if (regionFilter && priceFilter && destinationCards.length > 0) {
    var priceValue = document.getElementById('priceValue');
    var countText = document.getElementById('filterCount');
    var noResults = document.getElementById('noResults');
    function filterDestinations() {
      var region = regionFilter.value;
      var maxPrice = Number(priceFilter.value);
      var shown = 0;
      destinationCards.forEach(function (card) {
        var cardRegion = card.getAttribute('data-region');
        var cardPrice = Number(card.getAttribute('data-price'));
        var matchesRegion = region === 'all' || region === cardRegion;
        var matchesPrice = cardPrice <= maxPrice;
        if (matchesRegion && matchesPrice) {
          card.hidden = false;
          shown++;
        } else card.hidden = true;
      });
      priceValue.textContent = '৳ ' + maxPrice.toLocaleString('en-BD');
      countText.textContent = 'Showing ' + shown + ' destination(s)';
      noResults.hidden = shown !== 0;
    }
    regionFilter.addEventListener('change', filterDestinations);
    priceFilter.addEventListener('input', filterDestinations);
    var resetButton = document.getElementById('clearFilters');
    if (resetButton) resetButton.addEventListener('click', function () {
      regionFilter.value = 'all';
      priceFilter.value = '15000';
      filterDestinations();
    });
    filterDestinations();
  }
  var bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    var packagePrices = { cox: 6500, sylhet: 7200, sundarbans: 8500, bandarban: 9500 };
    var destination = document.getElementById('destination');
    var travelers = document.getElementById('travelers');
    var hotel = document.getElementById('hotel');
    var guide = document.getElementById('guide');
    var travelDate = document.getElementById('travelDate');
    var bookingMessage = document.getElementById('bookingMessage');
    var today = new Date();
    var todayString = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    travelDate.min = todayString;
    function money(amount) { return '৳ ' + Math.round(amount).toLocaleString('en-BD'); }
    function updateEstimate() {
      var count = Math.max(0, Number(travelers.value) || 0);
      var basePrice = packagePrices[destination.value] || 0;
      var base = basePrice * count;
      var addOnPerPerson = (hotel.checked ? 1500 : 0) + (guide.checked ? 800 : 0);
      var addOnTotal = addOnPerPerson * count;
      var subtotalAmount = base + addOnTotal;
      var discountAmount = count >= 5 ? subtotalAmount * 0.10 : 0;
      document.getElementById('baseCost').textContent = money(base);
      document.getElementById('addonCost').textContent = money(addOnTotal);
      document.getElementById('subtotal').textContent = money(subtotalAmount);
      document.getElementById('discount').textContent = '− ' + money(discountAmount);
      document.getElementById('finalCost').textContent = money(subtotalAmount - discountAmount);
    }
    [destination, travelers, hotel, guide].forEach(function (input) {
      input.addEventListener('input', updateEstimate);
      input.addEventListener('change', updateEstimate);
    });
    updateEstimate();
    bookingForm.addEventListener('reset', function () {
      setTimeout(function () { updateEstimate(); clearBookingErrors(); bookingMessage.textContent = ''; }, 0);
    });
    function clearBookingErrors() {
      ['nameError','emailError','phoneError','dateError','travelersError'].forEach(function (id) {
        document.getElementById(id).textContent = '';
      });
    }
    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearBookingErrors();
      bookingMessage.textContent = '';
      var valid = true;
      var name = document.getElementById('fullName').value.trim();
      var email = document.getElementById('bookingEmail').value.trim();
      var phone = document.getElementById('phone').value.trim();
      var count = Number(travelers.value);
      if (name.length < 2) { document.getElementById('nameError').textContent = 'Please enter your full name.'; valid = false; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { document.getElementById('emailError').textContent = 'Please enter a valid email address.'; valid = false; }
      if (phone.length < 7) { document.getElementById('phoneError').textContent = 'Please enter a valid phone number.'; valid = false; }
      if (!travelDate.value || travelDate.value < todayString) { document.getElementById('dateError').textContent = 'Please choose today or a future travel date.'; valid = false; }
      if (!Number.isInteger(count) || count < 1 || count > 30) { document.getElementById('travelersError').textContent = 'Enter 1 to 30 travellers.'; valid = false; }
      if (!destination.value) { destination.setCustomValidity('Please choose a destination.'); destination.reportValidity(); destination.setCustomValidity(''); valid = false; }
      if (valid) bookingMessage.textContent = 'Thank you! Your sample booking inquiry is ready. No real booking or payment was sent.';
      else bookingMessage.textContent = 'Please check the highlighted fields and try again.';
    });
  }
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var fields = [
        ['contactName','contactNameError','Please enter your name.'],
        ['contactEmail','contactEmailError','Please enter a valid email address.'],
        ['contactSubject','contactSubjectError','Please enter a subject.'],
        ['contactMessage','contactMessageError','Please write a message.']
      ];
      var valid = true;
      fields.forEach(function (field) {
        var value = document.getElementById(field[0]).value.trim();
        var error = document.getElementById(field[1]);
        error.textContent = '';
        if (!value || (field[0] === 'contactEmail' && !/^\S+@\S+\.\S+$/.test(value))) {
          error.textContent = field[2];
          valid = false;
        }
      });
      document.getElementById('contactStatus').textContent = valid ? 'Thanks! Your demo message has been checked. It was not sent to a server.' : 'Please correct the fields above.';
    });
  }
});
