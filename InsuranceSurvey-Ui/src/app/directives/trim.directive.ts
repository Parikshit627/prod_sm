import { Directive, HostListener, Optional, ElementRef } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: 'input[matInput]:not([matDatepicker]), textarea[matInput]'
})
export class TrimDirective {
  constructor(
    private el: ElementRef<HTMLInputElement | HTMLTextAreaElement>,
    @Optional() private ngControl: NgControl
  ) {}

  @HostListener('blur')
  onBlur() {
    const rawValue = this.el.nativeElement.value;

    
    if (rawValue && typeof rawValue === 'string') {
      const trimmed = rawValue.trim();

      if (this.ngControl?.control) {
        this.ngControl.control.setValue(trimmed);
      } else {
        this.el.nativeElement.value = trimmed;
      }
    }
  }
}
