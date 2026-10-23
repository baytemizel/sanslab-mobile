import React, { useSyncExternalStore } from "react";
import { View, StyleSheet } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";

import { BANNER_UNIT_ID } from "../services/ads";
import {
  adRequestOptions,
  canRequestAds,
  subscribeToConsent,
} from "../services/consent";
import { useApp } from "../state/AppContext";
import { showsAds } from "../premium/gates";

/**
 * Banner gösterilmeli mi? Premium kullanıcılarda ve UMP rızası alınmadan
 * HİÇBİR ŞEY gösterilmez (rıza olmadan reklam isteği Google politikasını
 * ihlal eder).
 *
 * Rıza akışı asenkron olduğu için sonucu abonelikle dinleriz; rıza gelince
 * banner kendiliğinden görünür.
 */
export function useBannerVisible(): boolean {
  const { isPremium } = useApp();
  const consentReady = useSyncExternalStore(
    subscribeToConsent,
    canRequestAds,
    () => false
  );
  return showsAds({ isPremium }) && consentReady;
}

/**
 * Ekranın en altına sabitlenen banner şeridi (kök layout'ta, Stack'in altında).
 * Alt güvenli alanı (home indicator / gesture bar) şerit kendisi doldurur.
 */
export default function AdBanner({
  bottomInset = 0,
  backgroundColor,
}: {
  bottomInset?: number;
  backgroundColor?: string;
}) {
  if (!useBannerVisible()) return null;

  return (
    <View style={[styles.wrap, { paddingBottom: bottomInset, backgroundColor }]}>
      <BannerAd
        unitId={BANNER_UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={adRequestOptions()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
});
