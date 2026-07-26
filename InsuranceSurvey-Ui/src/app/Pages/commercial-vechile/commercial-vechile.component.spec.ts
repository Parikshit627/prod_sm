import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialVechileComponent } from './commercial-vechile.component';

describe('CommercialVechileComponent', () => {
  let component: CommercialVechileComponent;
  let fixture: ComponentFixture<CommercialVechileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CommercialVechileComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialVechileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
