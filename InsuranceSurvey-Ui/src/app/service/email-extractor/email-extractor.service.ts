
import { Injectable } from '@angular/core';
// @ts-ignore The parser is a JavaScript module without a declaration file.
import { parseEmail } from '../email-extractor/core/parser.js'
@Injectable({
  providedIn: 'root'
})
export class EmailExtractorService {
  parse(emailText: string) {
    return parseEmail(emailText);
  }
}
