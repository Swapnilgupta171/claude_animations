"""python src/fullspeed.py PID : asks Windows not to run this one process in its power-saving mode (background jobs on battery are slowed down). Only that process, gone when it ends."""
import ctypes,sys;from ctypes import wintypes as W
class S(ctypes.Structure):_fields_=[('v',W.ULONG),('c',W.ULONG),('s',W.ULONG)]
k=ctypes.WinDLL('kernel32',use_last_error=True);k.OpenProcess.restype=W.HANDLE;h=k.OpenProcess(0x0200|0x1000,False,int(sys.argv[1]));s=S(1,1,0);print(k.SetProcessInformation(W.HANDLE(h),4,ctypes.byref(s),ctypes.sizeof(s)),ctypes.get_last_error())
