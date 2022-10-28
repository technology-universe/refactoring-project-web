import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateDocumentToolComponent } from './create-document-tool.component';

describe('CreateDocumentToolComponent', () => {
  let component: CreateDocumentToolComponent;
  let fixture: ComponentFixture<CreateDocumentToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateDocumentToolComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateDocumentToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
