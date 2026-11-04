package org.sditalfarih.eduji.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val EdujiLightColorScheme = lightColorScheme(
    primary = EdujiSagePrimary,
    onPrimary = EdujiSurface,
    primaryContainer = EdujiSageLight,
    onPrimaryContainer = EdujiSageDark,
    secondary = EdujiSecondaryWarm,
    onSecondary = EdujiSurface,
    background = EdujiBackground,
    onBackground = EdujiTextPrimary,
    surface = EdujiSurface,
    onSurface = EdujiTextPrimary,
    error = EdujiError,
    onError = EdujiSurface
)

@Composable
fun EdujiTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = EdujiLightColorScheme,
        typography = Typography,
        content = content
    )
}
