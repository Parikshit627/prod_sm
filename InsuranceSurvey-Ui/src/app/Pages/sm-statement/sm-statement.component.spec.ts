import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmStatementComponent } from './sm-statement.component';

describe('SmStatementComponent', () => {
  let component: SmStatementComponent;
  let fixture: ComponentFixture<SmStatementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SmStatementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SmStatementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
