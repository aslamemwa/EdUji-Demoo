package org.sditalfarih.eduji.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary

@Composable
fun ExamStatusBadge(
    status: String,
    modifier: Modifier = Modifier
) {
    val (bgColor, textColor, label) = when (status.uppercase()) {
        "READY", "SIAP_DIKERJAKAN", "AVAILABLE" -> Triple(
            EdujiSageLight,
            EdujiSagePrimary,
            "Siap Dikerjakan"
        )
        "IN_PROGRESS", "LANJUTKAN" -> Triple(
            Color(0xFFEBF8FF),
            Color(0xFF2B6CB0),
            "Lanjutkan"
        )
        "COMPLETED", "SUBMITTED", "SELESAI" -> Triple(
            Color(0xFFEDF2F7),
            EdujiTextSecondary,
            "Selesai"
        )
        "UPCOMING", "BELUM_DIBUKA", "LOCKED" -> Triple(
            Color(0xFFFFF5F5),
            Color(0xFFC53030),
            "Belum Dibuka"
        )
        else -> Triple(
            Color(0xFFEDF2F7),
            EdujiTextSecondary,
            status
        )
    }

    Box(
        modifier = modifier
            .background(bgColor, RoundedCornerShape(8.dp))
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = label,
            color = textColor,
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}
