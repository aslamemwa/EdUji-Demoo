package org.sditalfarih.eduji.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary

@Composable
fun SyncPill(
    syncStatus: String,
    modifier: Modifier = Modifier
) {
    val (bgColor, textColor, text) = when (syncStatus.uppercase()) {
        "SYNCED" -> Triple(
            EdujiSageLight,
            EdujiSagePrimary,
            "☁✓ Tersinkron ke Server"
        )
        "SYNCING" -> Triple(
            Color(0xFFFEFCBF),
            Color(0xFFB7791F),
            "☁⟳ Menyinkronkan..."
        )
        "SYNC_FAILED" -> Triple(
            Color(0xFFFEF3C7), // Amber tenang (UI_UX_GUIDELINES tone.caution)
            Color(0xFF92400E),
            "☁! Belum Terkirim"
        )
        "CONFLICT" -> Triple(
            Color(0xFFFED7D7),
            Color(0xFFC53030),
            "☁⚠ Konflik Sesi"
        )
        else -> Triple(
            Color(0xFFE2E8F0),
            Color(0xFF4A5568),
            "☁! Tersimpan di Perangkat"
        )
    }

    Box(
        modifier = modifier
            .background(bgColor, RoundedCornerShape(16.dp))
            .padding(horizontal = 12.dp, vertical = 6.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = textColor,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium
        )
    }
}
