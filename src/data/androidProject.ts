export interface AndroidSourceFile {
  path: string;
  label: string;
  language: 'kotlin' | 'xml' | 'gradle';
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/AndroidManifest.xml',
    label: 'AndroidManifest.xml',
    language: 'xml',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Strictly offline: no INTERNET, CALL_PHONE, or READ_PHONE_STATE permissions -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:label="TECNO Offline Dialer"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    path: 'app/build.gradle.kts',
    label: 'app/build.gradle.kts',
    language: 'gradle',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.offline.ussddialer"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.offline.ussddialer"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildFeatures { compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")

    // Local Room persistence (100% offline)
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")
}
`,
  },
  {
    path: 'app/src/main/java/com/offline/ussddialer/data/Entities.kt',
    label: 'data/Entities.kt',
    language: 'kotlin',
    content: `package com.offline.ussddialer.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "recent_logs")
data class RecentEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val target: String,
    val label: String?,
    val simSlot: Int,
    val isUssd: Boolean,
    val responsePreview: String,
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "contacts")
data class ContactEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val phone: String,
    val note: String = "",
    val favorite: Boolean = false,
    val preferredSim: Int = 1
)

@Entity(tableName = "ussd_menus")
data class UssdMenuEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val code: String,
    val title: String,
    val prompt: String,
    val optionsJson: String = "[]"
)

@Entity(tableName = "sim_profiles")
data class SimProfileEntity(
    @PrimaryKey val slot: Int,
    val shortName: String,
    val carrier: String,
    val phoneNumber: String,
    val currency: String,
    val balance: Double,
    val dataMb: Int,
    val smsCount: Int,
    val imei: String
)
`,
  },
  {
    path: 'app/src/main/java/com/offline/ussddialer/data/DialerDatabase.kt',
    label: 'data/DialerDatabase.kt',
    language: 'kotlin',
    content: `package com.offline.ussddialer.data

import android.content.Context
import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface DialerDao {
    @Query("SELECT * FROM recent_logs ORDER BY timestamp DESC")
    fun observeRecents(): Flow<List<RecentEntity>>

    @Insert
    suspend fun insertRecent(entry: RecentEntity)

    @Query("DELETE FROM recent_logs WHERE id = :id")
    suspend fun deleteRecent(id: Long)

    @Query("DELETE FROM recent_logs")
    suspend fun clearRecents()

    @Query("SELECT * FROM contacts ORDER BY favorite DESC, name ASC")
    fun observeContacts(): Flow<List<ContactEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertContact(contact: ContactEntity)

    @Query("DELETE FROM contacts WHERE id = :id")
    suspend fun deleteContact(id: Long)

    @Query("SELECT * FROM ussd_menus ORDER BY code ASC")
    fun observeMenus(): Flow<List<UssdMenuEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertMenu(menu: UssdMenuEntity)

    @Query("SELECT * FROM sim_profiles ORDER BY slot ASC")
    fun observeSims(): Flow<List<SimProfileEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertSim(sim: SimProfileEntity)
}

@Database(
    entities = [
        RecentEntity::class,
        ContactEntity::class,
        UssdMenuEntity::class,
        SimProfileEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class DialerDatabase : RoomDatabase() {
    abstract fun dao(): DialerDao

    companion object {
        @Volatile private var INSTANCE: DialerDatabase? = null

        fun get(context: Context): DialerDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    DialerDatabase::class.java,
                    "offline_ussd_dialer.db"
                ).build().also { INSTANCE = it }
            }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/offline/ussddialer/ui/TecnoTheme.kt',
    label: 'ui/TecnoTheme.kt',
    language: 'kotlin',
    content: `package com.offline.ussddialer.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val OledBlack = Color(0xFF000000)
val SurfaceCard = Color(0xFF141417)
val DialogSurface = Color(0xFF1A1A1F)
val HiOsGreen = Color(0xFF20D15D)
val HiOsBlue = Color(0xFF2B7FFF)
val MissedRed = Color(0xFFF05252)
val MutedGray = Color(0xFF8E8E93)

private val DialerColors = darkColorScheme(
    primary = HiOsGreen,
    onPrimary = Color.White,
    secondary = HiOsBlue,
    background = OledBlack,
    onBackground = Color.White,
    surface = SurfaceCard,
    onSurface = Color.White,
    surfaceVariant = DialogSurface,
    onSurfaceVariant = MutedGray,
    error = MissedRed
)

@Composable
fun TecnoDialerTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DialerColors,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/offline/ussddialer/ui/DialerScreen.kt',
    label: 'ui/DialerScreen.kt',
    language: 'kotlin',
    content: `package com.offline.ussddialer.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

enum class DialerTab { RECENTS, CONTACTS }

private val KeypadDigits = listOf(
    "1" to "oo", "2" to "ABC", "3" to "DEF",
    "4" to "GHI", "5" to "JKL", "6" to "MNO",
    "7" to "PQRS", "8" to "TUV", "9" to "WXYZ",
    "*" to "", "0" to "+", "#" to ""
)

@Composable
fun DialerScreen(
    dialInput: String,
    onInputChange: (String) -> Unit,
    sim1Label: String,
    sim2Label: String,
    onDialSim: (code: String, simSlot: Int) -> Unit,
    recentsContent: @Composable () -> Unit,
    contactsContent: @Composable () -> Unit
) {
    var activeTab by remember { mutableStateOf(DialerTab.RECENTS) }
    var keypadVisible by remember { mutableStateOf(true) }

    Scaffold(
        containerColor = OledBlack,
        bottomBar = {
            NavigationBar(containerColor = OledBlack, tonalElevation = 0.dp) {
                NavigationBarItem(
                    selected = activeTab == DialerTab.RECENTS,
                    onClick = { activeTab = DialerTab.RECENTS },
                    icon = { Icon(Icons.Default.Schedule, contentDescription = "Recents") },
                    label = { Text("Recents") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = HiOsBlue,
                        selectedTextColor = HiOsBlue,
                        indicatorColor = Color.Transparent,
                        unselectedIconColor = MutedGray,
                        unselectedTextColor = MutedGray
                    )
                )
                NavigationBarItem(
                    selected = activeTab == DialerTab.CONTACTS,
                    onClick = { activeTab = DialerTab.CONTACTS },
                    icon = { Icon(Icons.Default.Person, contentDescription = "Contacts") },
                    label = { Text("Contacts") },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = HiOsBlue,
                        selectedTextColor = HiOsBlue,
                        indicatorColor = Color.Transparent,
                        unselectedIconColor = MutedGray,
                        unselectedTextColor = MutedGray
                    )
                )
            }
        }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().padding(padding).background(OledBlack)) {
            if (activeTab == DialerTab.CONTACTS) {
                contactsContent()
            } else {
                // Scrollable Recents list (All / Missed Calls) above keypad
                Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                    recentsContent()
                }

                // Integrated collapsible TECNO HiOS keypad
                if (keypadVisible) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(OledBlack)
                            .padding(horizontal = 16.dp, vertical = 6.dp)
                    ) {
                        if (dialInput.isNotEmpty()) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                BasicTextField(
                                    value = dialInput,
                                    onValueChange = onInputChange,
                                    singleLine = true,
                                    cursorBrush = SolidColor(HiOsBlue),
                                    textStyle = TextStyle(
                                        color = Color.White,
                                        fontSize = 30.sp,
                                        textAlign = TextAlign.Center
                                    ),
                                    modifier = Modifier.weight(1f)
                                )
                                IconButton(
                                    onClick = { onInputChange(dialInput.dropLast(1)) }
                                ) {
                                    Icon(Icons.Default.Backspace, contentDescription = "Delete", tint = Color.White)
                                }
                            }
                        }

                        KeypadDigits.chunked(3).forEach { row ->
                            Row(modifier = Modifier.fillMaxWidth()) {
                                row.forEach { (digit, letters) ->
                                    Column(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(54.dp)
                                            .clip(CircleShape)
                                            .clickable { onInputChange(dialInput + digit) },
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.Center
                                    ) {
                                        Text(digit, fontSize = 27.sp, color = Color.White)
                                        if (letters.isNotEmpty()) {
                                            Text(letters, fontSize = 10.sp, color = MutedGray)
                                        }
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            // Split green SIM 1 | SIM 2 pill
                            Row(
                                modifier = Modifier
                                    .height(48.dp)
                                    .clip(RoundedCornerShape(24.dp))
                                    .background(HiOsGreen),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(68.dp)
                                        .fillMaxHeight()
                                        .clickable { onDialSim(dialInput.ifBlank { "*804#" }, 1) },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("SIM 1", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                                Box(Modifier.width(1.dp).fillMaxHeight().background(Color.White.copy(alpha = 0.3f)))
                                Box(
                                    modifier = Modifier
                                        .width(68.dp)
                                        .fillMaxHeight()
                                        .clickable { onDialSim(dialInput.ifBlank { "*804#" }, 2) },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("SIM 2", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }

                            Spacer(modifier = Modifier.width(12.dp))

                            // WhatsApp shortcut (offline simulation)
                            IconButton(
                                onClick = { onDialSim(dialInput.ifBlank { sim1Label }, 1) },
                                modifier = Modifier.size(48.dp).clip(CircleShape).background(HiOsGreen)
                            ) {
                                Icon(Icons.Default.Chat, contentDescription = "WhatsApp shortcut", tint = Color.White)
                            }

                            Spacer(modifier = Modifier.width(16.dp))

                            IconButton(onClick = { keypadVisible = false }) {
                                Icon(Icons.Default.Dialpad, contentDescription = "Hide keypad", tint = Color.White)
                            }
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/offline/ussddialer/MainActivity.kt',
    label: 'MainActivity.kt',
    language: 'kotlin',
    content: `package com.offline.ussddialer

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.lifecycleScope
import com.offline.ussddialer.data.DialerDatabase
import com.offline.ussddialer.data.RecentEntity
import com.offline.ussddialer.ui.DialerScreen
import com.offline.ussddialer.ui.TecnoDialerTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val db = DialerDatabase.get(this)

        setContent {
            TecnoDialerTheme {
                var input by remember { mutableStateOf("") }
                var activeCode by remember { mutableStateOf<Pair<String, Int>?>(null) }

                DialerScreen(
                    dialInput = input,
                    onInputChange = { input = it },
                    sim1Label = "Ethio",
                    sim2Label = "Safari",
                    onDialSim = { code, slot ->
                        val isUssd = code.startsWith("*") || code.endsWith("#")
                        activeCode = code to slot
                        // Save ONLY voice calls to Room Recents (never save USSD sessions)
                        if (!isUssd) {
                            lifecycleScope.launch {
                                db.dao().insertRecent(
                                    RecentEntity(
                                        target = code,
                                        label = null,
                                        simSlot = slot,
                                        isUssd = false,
                                        responsePreview = "Simulated outgoing call"
                                    )
                                )
                            }
                        }
                    },
                    recentsContent = {
                        Box(Modifier.fillMaxSize().padding(24.dp)) {
                            Text("Call-only logs loaded from Room DB (MM/DD format).")
                        }
                    },
                    contactsContent = {
                        Box(Modifier.fillMaxSize().padding(24.dp)) {
                            Text("Saved contacts loaded from Room DB.")
                        }
                    }
                )

                activeCode?.let { (code, _) ->
                    var reply by remember { mutableStateOf("") }
                    val cbeLines = listOf(
                        "1:My Account",
                        "2:Transfer to CBE Account",
                        "3:Beneficiary",
                        "4:Own Account Transfer",
                        "5:CBE Fast Loan",
                        "6:ATM Cash Out",
                        "7:Airtime",
                        "8:Other Transfers",
                        "9:CBEBirr",
                        "10:Next"
                    )
                    AlertDialog(
                        containerColor = com.offline.ussddialer.ui.DialogSurface,
                        onDismissRequest = { activeCode = null },
                        text = {
                            Column {
                                if (code == "*889#") {
                                    cbeLines.forEach { line ->
                                        Text(line, color = androidx.compose.ui.graphics.Color.White)
                                    }
                                } else {
                                    Text("Offline USSD simulation for $code.")
                                }
                                Spacer(Modifier.height(12.dp))
                                OutlinedTextField(
                                    value = reply,
                                    onValueChange = { reply = it },
                                    singleLine = true,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        },
                        dismissButton = {
                            TextButton(onClick = { activeCode = null }) {
                                Text("Cancel", color = com.offline.ussddialer.ui.HiOsBlue)
                            }
                        },
                        confirmButton = {
                            TextButton(onClick = { activeCode = null }) {
                                Text("Send", color = com.offline.ussddialer.ui.HiOsBlue)
                            }
                        }
                    )
                }
            }
        }
    }
}
`,
  },
];
