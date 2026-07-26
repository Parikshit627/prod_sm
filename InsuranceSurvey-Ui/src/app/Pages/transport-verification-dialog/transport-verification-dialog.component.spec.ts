import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransportVerificationDialogComponent } from './transport-verification-dialog.component';

describe('TransportVerificationDialogComponent', () => {
  let component: TransportVerificationDialogComponent;
  let fixture: ComponentFixture<TransportVerificationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransportVerificationDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransportVerificationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
