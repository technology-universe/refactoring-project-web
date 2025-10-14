// src/app/services/messaging.service.ts
import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/messaging';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root' // service sẽ được inject toàn cục, không cần thêm vào providers của module
})

export class MessagingService {
    // currentMessage = new BehaviorSubject<any>(null);

    constructor(private afMessaging: AngularFireMessaging) {
        // lắng nghe message khi app đang foreground
        this.afMessaging.messages.subscribe(
            (message) => {
                console.log('FCM message received (foreground):', message);
                // this.currentMessage.next(message);
            },
            (err) => console.error('Error listening messages', err)
        );
    }

    // Yêu cầu quyền và lấy token FCM
    requestPermission() {
        this.afMessaging.requestToken
            .subscribe(
                (token) => {
                    // console.log('FCM token:', token);
                    CacheAll.setCookie(CacheConst.FCM_TOEKN, token, 0);
                    
                    // TODO: gửi token lên server của bạn để lưu dưới dạng subscription
                },
                (err) => {
                    console.error('Permission denied or unable to get token', err);
                }
            );
    }

    // Lấy token (nếu cần dùng dưới dạng Promise)
    getToken(): Promise<string | null> {
        return new Promise((resolve, reject) => {
            this.afMessaging.requestToken.subscribe({
                next: (token) => resolve(token || null),
                error: (err) => reject(err)
            });
        });
    }

    // Hủy token (unsubscribe) nếu cần
    deleteToken(token: string) {
        console.warn('deleteToken: implement if needed using firebase.messaging().deleteToken(token)');
    }
}
