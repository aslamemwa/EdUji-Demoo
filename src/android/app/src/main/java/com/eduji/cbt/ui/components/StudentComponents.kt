package com.eduji.cbt.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiDanger
import com.eduji.cbt.ui.theme.EdujiDangerBg
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiPrimary
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlate900
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun StudentHeader(
    title: String,
    subtitle: String? = null,
    onBackClick: (() -> Unit)? = null
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (onBackClick != null) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(EdujiSurface)
                    .border(1.dp, EdujiBorder, RoundedCornerShape(8.dp))
                    .clickable { onBackClick() },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "←",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlate800
                )
            }
            Spacer(modifier = Modifier.width(12.dp))
        }

        Column(modifier = Modifier.weight(1f)) {
            if (subtitle != null) {
                Text(
                    text = subtitle,
                    fontSize = 12.sp,
                    color = EdujiSlate500,
                    fontWeight = FontWeight.Medium
                )
            }
            Text(
                text = title,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark
            )
        }
    }
}

@Composable
fun NetworkStatusBanner(
    isOnline: Boolean,
    modifier: Modifier = Modifier
) {
    val bg = if (isOnline) EdujiPositiveBg else EdujiCautionBg
    val border = if (isOnline) EdujiPositiveBorder else EdujiCautionBorder
    val fg = if (isOnline) EdujiPositive else EdujiCaution
    val icon = if (isOnline) "●" else "✕"
    val text = if (isOnline) "Terhubung ke Jaringan Sekolah" else "Tanpa Sinyal (Mode Offline Aktif)"

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .background(bg)
            .border(1.dp, border, RoundedCornerShape(8.dp))
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = icon,
                color = fg,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = text,
                color = fg,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium
            )
        }
    }
}

@Composable
fun WarningBox(
    message: String,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .background(EdujiCautionBg)
            .border(1.dp, EdujiCautionBorder, RoundedCornerShape(8.dp))
            .padding(12.dp)
    ) {
        Row(
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "⚠️",
                fontSize = 14.sp
            )
            Text(
                text = message,
                fontSize = 13.sp,
                color = EdujiCaution,
                lineHeight = 18.sp
            )
        }
    }
}

@Composable
fun PrimaryLargeButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    isLoading: Boolean = false
) {
    Button(
        onClick = onClick,
        enabled = enabled && !isLoading,
        modifier = modifier
            .fillMaxWidth()
            .height(50.dp),
        shape = RoundedCornerShape(10.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = EdujiSlateDark,
            contentColor = Color.White,
            disabledContainerColor = EdujiSlate200,
            disabledContentColor = EdujiSlate500
        )
    ) {
        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier.size(20.dp),
                color = Color.White,
                strokeWidth = 2.dp
            )
        } else {
            Text(
                text = text,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
fun SecondaryLargeButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier
            .fillMaxWidth()
            .height(50.dp),
        shape = RoundedCornerShape(10.dp),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = EdujiSurface,
            contentColor = EdujiSlate800
        ),
        border = ButtonDefaults.outlinedButtonBorder.copy(
            brush = androidx.compose.ui.graphics.SolidColor(EdujiBorder)
        )
    ) {
        Text(
            text = text,
            fontSize = 15.sp,
            fontWeight = FontWeight.Medium
        )
    }
}
