import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagsInputVComponent } from './tags-input-v.component';

describe('TagsInputVComponent', () => {
  let component: TagsInputVComponent;
  let fixture: ComponentFixture<TagsInputVComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TagsInputVComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TagsInputVComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
