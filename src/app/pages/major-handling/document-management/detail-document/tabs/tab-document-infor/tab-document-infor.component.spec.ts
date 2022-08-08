import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabDocumentInforComponent } from './tab-document-infor.component';

describe('TabDocumentInforComponent', () => {
  let component: TabDocumentInforComponent;
  let fixture: ComponentFixture<TabDocumentInforComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabDocumentInforComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabDocumentInforComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
