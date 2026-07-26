import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LetterLayoutComponent } from './letter-layout.component';

describe('LetterLayoutComponent', () => {
  let component: LetterLayoutComponent;
  let fixture: ComponentFixture<LetterLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LetterLayoutComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LetterLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
