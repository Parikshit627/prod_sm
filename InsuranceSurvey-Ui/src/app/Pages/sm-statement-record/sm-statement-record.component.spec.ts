import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmStatementRecordComponent } from './sm-statement-record.component';

describe('SmStatementRecordComponent', () => {
  let component: SmStatementRecordComponent;
  let fixture: ComponentFixture<SmStatementRecordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SmStatementRecordComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SmStatementRecordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
