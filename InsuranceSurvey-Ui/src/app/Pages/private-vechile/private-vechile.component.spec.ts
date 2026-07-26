import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrivateVechileComponent } from './private-vechile.component';

describe('PrivateVechileComponent', () => {
  let component: PrivateVechileComponent;
  let fixture: ComponentFixture<PrivateVechileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PrivateVechileComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrivateVechileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
