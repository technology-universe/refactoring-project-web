import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
    APP_INITIALIZER,
    Injectable,
    LOCALE_ID,
    NgModule,
} from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { ToastrModule } from 'ngx-toastr';

import { AppComponent } from './app.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { ErrorInterceptorProvider } from './core/interceptor/handle-error.intercept';
import { HeaderInterceptorProvider } from './core/interceptor/header-config.intercept';
import { GlobalVariables } from './core/constant/global-variables';
import '@angular/common/locales/global/vi';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import * as vi from '@assets/i18n/vi.json';
import { LoaderInterceptorProvider } from './core/interceptor/loader.interceptor';
import {
    DefaulTimeoutProvider,
    TimeoutInterceptorProvider,
} from './core/interceptor/timeout-config.intercept';
import { NgIdleModule } from '@ng-idle/core';
import { IConfig, NgxMaskModule } from 'ngx-mask';
import { ParameterInterceptorProvider } from './core/interceptor/parameter-config.intercept';
import { isBNH } from './core/lib/check-province-code';
import { PrimeNGConfig } from 'primeng/api';
import { ProvinceParameterInterceptorProvider } from './core/interceptor/province-parameter-config.intercept';
import { DomainParameterInterceptorProvider } from './core/interceptor/domain-parameter-config.intercept';
import { AngularFireModule } from '@angular/fire';
import { AngularFireMessagingModule } from '@angular/fire/messaging';
import { environment } from '../environments/environment';
import { AngularFireDatabaseModule } from '@angular/fire/database';
import { AngularFireAuthModule } from '@angular/fire/auth';
import { MessagingService } from './core/services/firebase/messaging.service';
import { MonacoEditorModule, NgxMonacoEditorConfig } from 'ngx-monaco-editor';
import { FormsModule } from '@angular/forms';

@Injectable()
export class CustomTranslateLoader implements TranslateLoader {
    constructor(private http: HttpClient) { }

    getTranslation(lang: string): Observable<any> {
        return of(vi).pipe(map((item) => item['default']));
        // return of(lang === 'vi' ? vi : en).pipe(map((item) => item['default']));
    }
}

const maskConfig: Partial<IConfig> = {
    allowNegativeNumbers: true,
    thousandSeparator: isBNH ? ',' : '.',
    decimalMarker: isBNH ? '.' : ',',
    separatorLimit: '1000000000000000',
};

const initializeAppFactory = (primeConfig: PrimeNGConfig) => () => {
    primeConfig.ripple = true;
};

const monacoConfig: NgxMonacoEditorConfig = {
    baseUrl: '/assets',   // ✅ Chỉ trỏ đến /assets, KHÔNG phải /assets/monaco
    defaultOptions: {
        scrollBeyondLastLine: false,
        theme: 'vs-light',
        fontSize: 14,
    }
};

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        HttpClientModule,
        AppRoutingModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useClass: CustomTranslateLoader,
                deps: [HttpClient],
            },
            defaultLanguage: 'vi',
            useDefaultLang: true,
        }),
        ToastrModule.forRoot({
            positionClass: 'toast-bottom-right',
            preventDuplicates: true,
            maxOpened: 5,
            autoDismiss: true,
        }),
        NgIdleModule.forRoot(),
        NgxMaskModule.forRoot(maskConfig),
        // AngularFireModule.initializeApp(environment.firebaseConfig),
        // AngularFireMessagingModule
        MonacoEditorModule.forRoot(monacoConfig),  // Import toàn cục
        FormsModule,

        AngularFireDatabaseModule,
        AngularFireAuthModule,
        AngularFireMessagingModule,
        AngularFireModule.initializeApp(environment.firebaseConfig),
    ],
    providers: [
        GlobalVariables,
        HeaderInterceptorProvider,
        ProvinceParameterInterceptorProvider,
        DomainParameterInterceptorProvider,
        ParameterInterceptorProvider,
        DefaulTimeoutProvider,
        TimeoutInterceptorProvider,
        ErrorInterceptorProvider,
        LoaderInterceptorProvider,
        { provide: LOCALE_ID, useValue: 'vi' },
        { provide: DecimalPipe },
        { provide: DatePipe },
        {
            provide: APP_INITIALIZER,
            useFactory: initializeAppFactory,
            deps: [PrimeNGConfig],
            multi: true,
        },
        MessagingService
    ],
    bootstrap: [AppComponent],
})
export class AppModule { }
