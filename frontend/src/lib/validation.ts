export type FieldErrors = Record<string, string[]>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email wajib diisi.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Format email tidak valid.';
  return null;
}

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = [emailErr];
  if (!password) errors.password = ['Password wajib diisi.'];
  return errors;
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  passwordConfirmation: string,
): FieldErrors {
  const errors: FieldErrors = {};
  if (name.trim().length < 2) {
    errors.name = ['Nama lengkap minimal 2 karakter.'];
  }
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = [emailErr];
  if (password.length < 8) {
    errors.password = ['Password minimal 8 karakter.'];
  } else if (password !== passwordConfirmation) {
    errors.password_confirmation = ['Konfirmasi password tidak cocok.'];
  }
  return errors;
}

export function validateCheckoutForm(
  recipientName: string,
  phone: string,
  shippingAddress: string,
): FieldErrors {
  const errors: FieldErrors = {};
  if (recipientName.trim().length < 2) {
    errors.recipient_name = ['Nama penerima minimal 2 karakter.'];
  }
  const trimmedPhone = phone.trim();
  if (!trimmedPhone) {
    errors.phone = ['Nomor telepon wajib diisi.'];
  } else if (!PHONE_REGEX.test(trimmedPhone)) {
    errors.phone = ['Format nomor telepon harus 8–20 digit/karakter (+, -, spasi).'];
  }
  if (shippingAddress.trim().length < 10) {
    errors.shipping_address = ['Alamat pengiriman minimal 10 karakter agar kurir mudah menemukan lokasi.'];
  }
  return errors;
}

export function validateProductForm(input: {
  name: string;
  categoryId: string;
  price: string;
  stock: string;
  shortDescription: string;
  isEdit: boolean;
  hasImageFile: boolean;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) {
    errors.name = ['Nama produk minimal 2 karakter.'];
  }
  if (!input.categoryId) {
    errors.category_id = ['Kategori produk wajib dipilih.'];
  }
  const parsedPrice = Number(input.price);
  if (input.price === '' || !Number.isInteger(parsedPrice) || parsedPrice < 0) {
    errors.price = ['Harga harus berupa angka bulat minimal Rp 0.'];
  }
  const parsedStock = Number(input.stock);
  if (input.stock === '' || !Number.isInteger(parsedStock) || parsedStock < 0) {
    errors.stock = ['Stok harus berupa angka bulat minimal 0.'];
  }
  if (input.shortDescription.trim().length < 5) {
    errors.short_description = ['Deskripsi singkat minimal 5 karakter.'];
  }
  if (!input.isEdit && !input.hasImageFile) {
    errors.image = ['Gambar produk wajib diunggah saat membuat produk baru.'];
  }
  return errors;
}

export function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
