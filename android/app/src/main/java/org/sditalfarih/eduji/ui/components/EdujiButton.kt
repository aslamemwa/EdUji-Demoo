package org.sditalfarih.eduji.ui.components

import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface

@Composable
fun EdujiPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    backgroundColor: Color = EdujiSagePrimary
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = backgroundColor,
            contentColor = EdujiSurface
        ),
        modifier = modifier
            .fillMaxWidth()
            .height(58.dp)
            .defaultMinSize(minWidth = 120.dp, minHeight = 56.dp)
    ) {
        Text(
            text = text,
            fontSize = 18.sp
        )
    }
}

@Composable
fun EdujiOutlinedButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.outlinedButtonColors(
            contentColor = EdujiSagePrimary
        ),
        modifier = modifier
            .fillMaxWidth()
            .height(58.dp)
            .defaultMinSize(minWidth = 120.dp, minHeight = 56.dp)
    ) {
        Text(
            text = text,
            fontSize = 18.sp
        )
    }
}
