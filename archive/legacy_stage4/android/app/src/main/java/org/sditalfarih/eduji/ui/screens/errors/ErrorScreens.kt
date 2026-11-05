package org.sditalfarih.eduji.ui.screens.errors

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.core.security.KioskManager
import org.sditalfarih.eduji.ui.components.EdujiPrimaryButton
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiError
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary

// A11: Sesi Terkunci / Dialihkan (F-01 Device Conflict - 409)
@Composable
fun SessionLockedScreen(
    onReturnHome: () -> Unit
) {
    val context = LocalContext.current
    val activity = context as? Activity

    BackHandler {
        if (activity != null) KioskManager.exitKioskMode(activity)
        onReturnHome()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Perhatian Sesi Ujian",
            subtitle = "SDIT Al-Farih"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(top = 40.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(100.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFED7D7)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "🔒", fontSize = 48.sp)
                }

                Spacer(modifier = Modifier.height(24.dp))

                Text(
                    text = "Sesi Dialihkan ke Perangkat Lain",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiError,
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(12.dp))

                Text(
                    text = "Pengerjaan ujianmu telah dialihkan atau dilanjutkan di perangkat/tablet lain.\n\nSesi pengerjaan di tablet ini telah dinonaktifkan demi keamanan ujian. Silakan tanyakan kepada pengawas ujian jika kamu membutuhkan bantuan.",
                    fontSize = 17.sp,
                    color = EdujiTextSecondary,
                    textAlign = TextAlign.Center,
                    lineHeight = 24.sp
                )
            }

            EdujiPrimaryButton(
                text = "Keluar ke Halaman Awal",
                onClick = {
                    if (activity != null) {
                        KioskManager.exitKioskMode(activity)
                    }
                    onReturnHome()
                }
            )
        }
    }
}

// A14: Banner Offline Lembut
@Composable
fun OfflineNotificationBanner(
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .background(Color(0xFFE2E8F0))
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(text = "📡", fontSize = 16.sp)
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Mode Offline: Jawabanmu tetap tersimpan aman di tablet ini.",
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = EdujiTextPrimary
            )
        }
    }
}
