import {
  parsePhoneNumber,
  isValidPhoneNumber,
  CountryCode,
} from "libphonenumber-js";
import { BadRequestError } from "../utils/errors";
import { stripPhoneDigits, hasPlausibleLength } from "../utils/phone";

export class PhoneValidationService {
  normalize(raw: string, countryCode: CountryCode = "YE"): string {
    if (!hasPlausibleLength(raw)) {
      throw new BadRequestError(
        "رقم الهاتف غير صحيح. تأكد من اختيار الدولة وإدخال الرقم بشكل صحيح.",
      );
    }

    try {
      const phone = parsePhoneNumber(raw, countryCode);

      if (!phone || !phone.isValid()) {
        throw new BadRequestError(
          "رقم الهاتف غير صحيح. تأكد من اختيار الدولة وإدخال الرقم بشكل صحيح.",
        );
      }

      return phone.number; // E.164: +967771234567
    } catch (err) {
      if (err instanceof BadRequestError) throw err;
      throw new BadRequestError("رقم الهاتف غير صحيح.");
    }
  }

  isValid(raw: string, countryCode: CountryCode = "YE"): boolean {
    try {
      return isValidPhoneNumber(raw, countryCode);
    } catch {
      return false;
    }
  }
}
