import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApkRoutingComponent } from './apk-routing.component';

describe('ApkRoutingComponent', () => {
  let component: ApkRoutingComponent;
  let fixture: ComponentFixture<ApkRoutingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApkRoutingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApkRoutingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
