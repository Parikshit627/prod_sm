import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmountWiseSubDashboardComponent } from './amount-wise-sub-dashboard.component';

describe('AmountWiseSubDashboardComponent', () => {
  let component: AmountWiseSubDashboardComponent;
  let fixture: ComponentFixture<AmountWiseSubDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AmountWiseSubDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AmountWiseSubDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
