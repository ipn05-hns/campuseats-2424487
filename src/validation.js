export function validateCheckout(values = {}) {
  const errors = {};
  const name = typeof values.name === 'string' ? values.name.trim() : '';
  const mahallah = typeof values.mahallah === 'string' ? values.mahallah.trim() : '';
  const pickupTime = typeof values.pickupTime === 'string' ? values.pickupTime.trim() : '';

  if (name.length < 3) {
    errors.name = 'Enter your name (at least 3 characters).';
  }

  if (!mahallah) {
    errors.mahallah = 'Choose your mahallah.';
  }

  if (!pickupTime) {
    errors.pickupTime = 'Choose a pickup time.';
  } else if (pickupTime < '07:00' || pickupTime > '22:00') {
    errors.pickupTime = 'Pickup must be between 7:00 am and 10:00 pm.';
  }

  return errors;
}