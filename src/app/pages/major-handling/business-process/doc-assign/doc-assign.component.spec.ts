import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocAssignComponent } from './doc-assign.component';

describe('DocAssignComponent', () => {
  let component: DocAssignComponent;
  let fixture: ComponentFixture<DocAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocAssignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
