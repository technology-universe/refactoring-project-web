import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiChoiceListModalComponent } from './multi-choice-list-modal.component';

describe('MultiChoiceListModalComponent', () => {
  let component: MultiChoiceListModalComponent;
  let fixture: ComponentFixture<MultiChoiceListModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiChoiceListModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiChoiceListModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
