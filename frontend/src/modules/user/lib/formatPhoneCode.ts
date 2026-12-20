const CODE_DIGITS = 6;
const GROUP_SIZE = 3;


 // `965237` => `965-237`
export function formatPhoneCode(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, CODE_DIGITS);

  if (digits.length <= GROUP_SIZE) {
    return digits;
  }

  return `${digits.slice(0, GROUP_SIZE)}-${digits.slice(GROUP_SIZE)}`;
}
